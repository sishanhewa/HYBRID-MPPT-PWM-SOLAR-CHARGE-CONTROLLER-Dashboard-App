// ============================================================================
// MPPT Service (Cloud Edition)
// ============================================================================
// Handles all communication with the Supabase Cloud Database.
// The ESP32 and this React app both sync via the Supabase backend.
// ============================================================================

import { getSupabaseClient } from './supabaseClient';

// ======================== TypeScript Interfaces ========================

export interface TelemetryData {
  // Power & Energy
  powerInput: number;
  powerOutput: number;
  voltageInput: number;
  voltageOutput: number;
  currentInput: number;
  currentOutput: number;
  batteryPercent: number;
  Wh: number;
  kWh: number;
  MWh: number;
  energySavings: number;
  peakPower: number;

  // System Status
  temperature: number;
  fanStatus: number;
  buckEnable: number;
  bypassEnable: number;
  inputSource: number;
  chargeState: string;
  daysRunning: number;
  secondsElapsed: number;
  loopTime: number;
  outputDeviation: number;

  // PWM Data
  PWM: number;
  PPWM: number;
  pwmMax: number;
  pwmMaxLimited: number;

  // Algorithm & Mode
  MPPT_Mode: number;
  output_Mode: number;

  // Error Flags
  ERR: number;
  FLV: number;
  BNC: number;
  IUV: number;
  IOC: number;
  OOV: number;
  OOC: number;
  OTE: number;
  REC: number;
}

export interface DeviceSettings {
  MPPT_Mode: number;
  output_Mode: number;
  voltageBatteryMax: number;
  voltageBatteryMin: number;
  currentCharging: number;
  enableFan: number;
  enableWiFi: number;
  temperatureFan: number;
  temperatureMax: number;
  backlightSleepMode: number;
  factoryResetTrigger?: number; // Used to tell ESP32 to reset
}

export interface ApiResponse {
  status: "ok" | "error";
  message: string;
}

// ======================== API Methods ========================

/**
 * Fetch latest telemetry data from Supabase (Row ID 1)
 */
export async function fetchTelemetry(): Promise<TelemetryData> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase client not configured");

  const { data, error } = await supabase
    .from('telemetry_data')
    .select('*')
    .eq('id', 1)
    .single();

  if (error) throw new Error(`Telemetry fetch failed: ${error.message}`);
  return data as TelemetryData;
}

/**
 * Fetch current device settings from Supabase (Row ID 1)
 */
export async function fetchSettings(): Promise<DeviceSettings> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase client not configured");

  const { data, error } = await supabase
    .from('device_settings')
    .select('*')
    .eq('id', 1)
    .single();

  if (error) throw new Error(`Settings fetch failed: ${error.message}`);
  return data as DeviceSettings;
}

/**
 * Save new settings to Supabase (Row ID 1).
 * The ESP32 will pull these changes on its next sync cycle.
 */
export async function saveSettingsToDevice(
  settings: Partial<DeviceSettings>
): Promise<ApiResponse> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase client not configured");

  const { error } = await supabase
    .from('device_settings')
    .update({ ...settings, updated_at: new Date().toISOString() })
    .eq('id', 1);

  if (error) {
    throw new Error(`Settings save failed: ${error.message}`);
  }
  return { status: "ok", message: "Settings saved to cloud" };
}

/**
 * Trigger a factory reset on the ESP32 via Supabase
 * We just set a flag in the settings table that the ESP32 reads and acts upon.
 */
export async function factoryResetDevice(): Promise<ApiResponse> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase client not configured");

  const { error } = await supabase
    .from('device_settings')
    .update({ factoryResetTrigger: 1, updated_at: new Date().toISOString() })
    .eq('id', 1);

  if (error) {
    throw new Error(`Factory reset trigger failed: ${error.message}`);
  }
  return { status: "ok", message: "Factory reset command queued in cloud" };
}

/**
 * Test connection to Supabase
 * Returns true if successful, false otherwise
 */
export async function testConnection(): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;

  try {
    // Attempt a lightweight query
    const { error } = await supabase
      .from('device_settings')
      .select('id')
      .limit(1);
    
    return !error;
  } catch {
    return false;
  }
}
