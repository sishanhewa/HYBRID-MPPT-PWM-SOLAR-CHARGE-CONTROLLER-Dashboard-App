// ============================================================================
// MPPT Context (Cloud Edition)
// ============================================================================
// Wraps the app to provide live telemetry data, connection status,
// and Supabase configuration management to all pages via React Context.
// ============================================================================

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { useMPPT, type ConnectionStatus, type PowerReading } from "../hooks/useMPPT";
import { testConnection, type TelemetryData } from "../services/mpptService";
import { getSupabaseConfig, setSupabaseConfig, clearSupabaseConfig } from "../services/supabaseClient";

interface MPPTContextValue {
  /** Latest telemetry data */
  data: TelemetryData | null;
  /** Connection status */
  connectionStatus: ConnectionStatus;
  /** Whether connected to Supabase */
  isConnected: boolean;
  /** Error message */
  error: string | null;
  /** Power reading history for charts */
  powerHistory: PowerReading[];
  /** Current Supabase config */
  config: { url: string, key: string };
  /** Update Supabase credentials and test connection */
  connectToCloud: (url: string, key: string) => Promise<boolean>;
  /** Disconnect from the cloud */
  disconnect: () => void;
  /** Manually trigger a data refresh */
  refresh: () => Promise<void>;
}

const MPPTContext = createContext<MPPTContextValue | null>(null);

export function MPPTProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState(getSupabaseConfig());
  const [pollingEnabled, setPollingEnabled] = useState(!!config.url && !!config.key);

  const {
    data,
    connectionStatus,
    isConnected,
    error,
    powerHistory,
    refresh,
  } = useMPPT(pollingEnabled);

  const connectToCloud = useCallback(async (url: string, key: string): Promise<boolean> => {
    // Save temporarily to test
    setSupabaseConfig(url, key);
    
    // Test connection
    const success = await testConnection();
    if (success) {
      setConfig({ url, key });
      setPollingEnabled(true);
    } else {
      // Revert on failure
      clearSupabaseConfig();
    }
    return success;
  }, []);

  const disconnect = useCallback(() => {
    clearSupabaseConfig();
    setConfig({ url: "", key: "" });
    setPollingEnabled(false);
  }, []);

  return (
    <MPPTContext.Provider
      value={{
        data,
        connectionStatus,
        isConnected,
        error,
        powerHistory,
        config,
        connectToCloud,
        disconnect,
        refresh,
      }}
    >
      {children}
    </MPPTContext.Provider>
  );
}

export function useMPPTContext(): MPPTContextValue {
  const context = useContext(MPPTContext);
  if (!context) {
    throw new Error("useMPPTContext must be used within a MPPTProvider");
  }
  return context;
}
