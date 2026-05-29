// ============================================================================
// useMPPT Hook (Cloud Edition)
// ============================================================================
// Uses Supabase Realtime WebSockets to instantly receive updates whenever 
// the ESP32 writes to the database. No manual polling is required!
// ============================================================================

import { useState, useEffect, useCallback, useRef } from "react";
import { getSupabaseClient } from "../services/supabaseClient";
import { fetchTelemetry, type TelemetryData } from "../services/mpptService";

export type ConnectionStatus = "disconnected" | "connecting" | "connected";

/** A single timestamped power reading for chart history */
export interface PowerReading {
  time: string; // HH:MM format
  timestamp: number; // Unix timestamp in ms
  power: number; // Watts
}

const MAX_HISTORY_POINTS = 500;

export interface UseMPPTResult {
  /** Latest telemetry data (null if never fetched) */
  data: TelemetryData | null;
  /** Current connection status to Supabase Realtime */
  connectionStatus: ConnectionStatus;
  /** Whether the dashboard is connected to Supabase */
  isConnected: boolean;
  /** Error message if connection failed */
  error: string | null;
  /** Accumulated power readings for chart display */
  powerHistory: PowerReading[];
  /** Manually trigger a refresh */
  refresh: () => Promise<void>;
}

export function useMPPT(enabled = true): UseMPPTResult {
  const [data, setData] = useState<TelemetryData | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("disconnected");
  const [error, setError] = useState<string | null>(null);
  const [powerHistory, setPowerHistory] = useState<PowerReading[]>([]);
  
  const initialFetchDone = useRef(false);

  const loadInitialData = useCallback(async () => {
    try {
      setConnectionStatus("connecting");
      const initialData = await fetchTelemetry();
      setData(initialData);
      setConnectionStatus("connected");
      setError(null);
    } catch (err) {
      console.error("Initial fetch failed:", err);
      setConnectionStatus("disconnected");
      setError(err instanceof Error ? err.message : "Failed to connect to Supabase");
    }
  }, []);

  // Update history buffer
  const updateHistory = useCallback((power: number) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    setPowerHistory((prev) => {
      const next = [
        ...prev,
        {
          time: timeStr,
          timestamp: now.getTime(),
          power: power,
        },
      ];
      if (next.length > MAX_HISTORY_POINTS) {
        return next.slice(next.length - MAX_HISTORY_POINTS);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (!enabled) {
      setConnectionStatus("disconnected");
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setConnectionStatus("disconnected");
      setError("Supabase Configuration Missing");
      return;
    }

    // Load initial data once on mount
    if (!initialFetchDone.current) {
      loadInitialData();
      initialFetchDone.current = true;
    } else {
      setConnectionStatus("connected"); // if just re-running effect
    }

    // Set up Realtime Subscription
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE', // We only care about updates to Row 1
          schema: 'public',
          table: 'telemetry_data',
        },
        (payload) => {
          // payload.new contains the updated row data
          const newData = payload.new as TelemetryData;
          setData(newData);
          
          if (newData.powerInput !== undefined) {
             updateHistory(newData.powerInput);
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setConnectionStatus("connected");
          setError(null);
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setConnectionStatus("disconnected");
          setError("Realtime connection lost");
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [enabled, loadInitialData, updateHistory]);

  // Reset state when Supabase credentials change in localStorage
  useEffect(() => {
    const handleStorageChange = () => {
      initialFetchDone.current = false;
      setData(null);
      setPowerHistory([]);
      loadInitialData();
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [loadInitialData]);

  return {
    data,
    connectionStatus,
    isConnected: connectionStatus === "connected",
    error,
    powerHistory,
    refresh: loadInitialData,
  };
}
