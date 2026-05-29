// ============================================================================
// MPPT Context — Global state provider for ESP32 MPPT telemetry data
// ============================================================================
// Wraps the app to provide live telemetry data, connection status,
// and ESP32 IP management to all pages via React Context.
// ============================================================================

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { useMPPT, type ConnectionStatus, type PowerReading } from "../hooks/useMPPT";
import {
  getESP32IP,
  setESP32IP,
  testConnection,
  type TelemetryData,
} from "../services/mpptService";

interface MPPTContextValue {
  /** Latest telemetry data */
  data: TelemetryData | null;
  /** Connection status */
  connectionStatus: ConnectionStatus;
  /** Whether connected to ESP32 */
  isConnected: boolean;
  /** Error message */
  error: string | null;
  /** Power reading history for charts */
  powerHistory: PowerReading[];
  /** Current ESP32 IP address */
  esp32IP: string;
  /** Update the ESP32 IP and test connection */
  connectToDevice: (ip: string) => Promise<boolean>;
  /** Disconnect from the device */
  disconnect: () => void;
  /** Manually trigger a data refresh */
  refresh: () => Promise<void>;
}

const MPPTContext = createContext<MPPTContextValue | null>(null);

export function MPPTProvider({ children }: { children: ReactNode }) {
  const [esp32IP, setIP] = useState(getESP32IP());
  const [pollingEnabled, setPollingEnabled] = useState(!!getESP32IP());

  const {
    data,
    connectionStatus,
    isConnected,
    error,
    powerHistory,
    refresh,
  } = useMPPT(pollingEnabled);

  const connectToDevice = useCallback(async (ip: string): Promise<boolean> => {
    // Test connection first
    const success = await testConnection(ip);
    if (success) {
      setESP32IP(ip);
      setIP(ip);
      setPollingEnabled(true);
    }
    return success;
  }, []);

  const disconnect = useCallback(() => {
    setESP32IP("");
    setIP("");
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
        esp32IP,
        connectToDevice,
        disconnect,
        refresh,
      }}
    >
      {children}
    </MPPTContext.Provider>
  );
}

/**
 * Hook to access the MPPT context from any component
 * @throws if used outside of MPPTProvider
 */
export function useMPPTContext(): MPPTContextValue {
  const context = useContext(MPPTContext);
  if (!context) {
    throw new Error("useMPPTContext must be used within a MPPTProvider");
  }
  return context;
}
