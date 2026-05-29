// ============================================================================
// useMPPT Hook — Real-time polling hook for ESP32 MPPT telemetry data
// ============================================================================
// Polls the ESP32's /api/data endpoint at a configurable interval and
// maintains connection state. Also accumulates power readings in memory
// for the Analytics page's real-time power chart.
// ============================================================================

import { useState, useEffect, useCallback, useRef } from "react";
import {
  fetchTelemetry,
  getESP32IP,
  type TelemetryData,
} from "../services/mpptService";

export type ConnectionStatus = "disconnected" | "connecting" | "connected";

/** A single timestamped power reading for chart history */
export interface PowerReading {
  time: string; // HH:MM format
  timestamp: number; // Unix timestamp in ms
  power: number; // Watts
}

const MAX_HISTORY_POINTS = 500; // Keep last 500 readings (~16 min at 2s interval)
const POLL_INTERVAL = 2000; // 2 seconds, matching the ESP32's millisWiFiInterval

export interface UseMPPTResult {
  /** Latest telemetry data (null if never fetched) */
  data: TelemetryData | null;
  /** Current connection status */
  connectionStatus: ConnectionStatus;
  /** Whether the dashboard is currently connected */
  isConnected: boolean;
  /** Error message if connection failed */
  error: string | null;
  /** Accumulated power readings for chart display */
  powerHistory: PowerReading[];
  /** Number of consecutive failures */
  failureCount: number;
  /** Manually trigger a refresh */
  refresh: () => Promise<void>;
}

export function useMPPT(enabled = true): UseMPPTResult {
  const [data, setData] = useState<TelemetryData | null>(null);
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("disconnected");
  const [error, setError] = useState<string | null>(null);
  const [powerHistory, setPowerHistory] = useState<PowerReading[]>([]);
  const [failureCount, setFailureCount] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const failureCountRef = useRef(0);

  const fetchData = useCallback(async () => {
    const ip = getESP32IP();
    if (!ip) {
      setConnectionStatus("disconnected");
      setError("No ESP32 IP configured");
      return;
    }

    // Only show "connecting" on first attempt or after disconnection
    if (failureCountRef.current > 0 || !data) {
      setConnectionStatus("connecting");
    }

    try {
      const telemetry = await fetchTelemetry();
      setData(telemetry);
      setConnectionStatus("connected");
      setError(null);
      failureCountRef.current = 0;
      setFailureCount(0);

      // Accumulate power reading for charts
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
            power: telemetry.powerInput,
          },
        ];
        // Trim to max history size
        if (next.length > MAX_HISTORY_POINTS) {
          return next.slice(next.length - MAX_HISTORY_POINTS);
        }
        return next;
      });
    } catch (err) {
      failureCountRef.current += 1;
      setFailureCount(failureCountRef.current);

      if (failureCountRef.current >= 3) {
        setConnectionStatus("disconnected");
        setError(
          err instanceof Error ? err.message : "Connection to ESP32 failed"
        );
      } else {
        setConnectionStatus("connecting");
        setError("Attempting to reconnect...");
      }
    }
  }, [data]);

  // Start/stop polling based on enabled state and IP availability
  useEffect(() => {
    if (!enabled) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Initial fetch
    fetchData();

    // Set up polling interval
    intervalRef.current = setInterval(fetchData, POLL_INTERVAL);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [enabled, fetchData]);

  // Reset state when IP changes
  useEffect(() => {
    const handleStorageChange = () => {
      setData(null);
      setConnectionStatus("disconnected");
      setError(null);
      setPowerHistory([]);
      failureCountRef.current = 0;
      setFailureCount(0);
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return {
    data,
    connectionStatus,
    isConnected: connectionStatus === "connected",
    error,
    powerHistory,
    failureCount,
    refresh: fetchData,
  };
}
