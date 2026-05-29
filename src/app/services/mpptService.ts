// ============================================================================
// MPPT Service — API communication layer for the ESP32 MPPT charge controller
// ============================================================================
// Handles all HTTP communication with the ESP32's REST API endpoints.
// The ESP32 IP address is stored in localStorage for persistence.
// ============================================================================

const STORAGE_KEY = "mppt-esp32-ip";
const DEFAULT_TIMEOUT = 5000; // 5 second timeout for API requests

// ======================== TypeScript Interfaces ========================

/** Real-time telemetry data from /api/data */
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

  // Active Configuration
  voltageBatteryMax: number;
  voltageBatteryMin: number;
  currentCharging: number;
  enableFan: number;
  enableWiFi: number;
  temperatureFan: number;
  temperatureMax: number;
  backlightSleepMode: number;
}

/** Device configuration from /api/settings */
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
  enableLCD: number;
  enableBluetooth: number;
  flashMemLoad: number;
  electricalPrice: number;
}

/** API response for settings/reset operations */
export interface ApiResponse {
  status: "ok" | "error";
  message: string;
}

// ======================== IP Address Management ========================

/** Get the stored ESP32 IP address */
export function getESP32IP(): string {
  return localStorage.getItem(STORAGE_KEY) || "";
}

/** Save the ESP32 IP address to localStorage */
export function setESP32IP(ip: string): void {
  localStorage.setItem(STORAGE_KEY, ip.trim());
}

/** Build the base URL from the stored IP */
function getBaseURL(): string {
  const ip = getESP32IP();
  if (!ip) throw new Error("ESP32 IP address not configured");
  // Support both raw IP and full URL formats
  if (ip.startsWith("http")) return ip;
  return `http://${ip}`;
}

// ======================== API Methods ========================

/** Fetch with timeout support */
async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeout = DEFAULT_TIMEOUT
): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(id);
  }
}

/**
 * Fetch real-time telemetry data from the ESP32
 * GET /api/data
 */
export async function fetchTelemetry(): Promise<TelemetryData> {
  const baseURL = getBaseURL();
  const response = await fetchWithTimeout(`${baseURL}/api/data`);
  if (!response.ok) {
    throw new Error(`Telemetry fetch failed: ${response.status}`);
  }
  return response.json();
}

/**
 * Fetch current device settings from the ESP32
 * GET /api/settings
 */
export async function fetchSettings(): Promise<DeviceSettings> {
  const baseURL = getBaseURL();
  const response = await fetchWithTimeout(`${baseURL}/api/settings`);
  if (!response.ok) {
    throw new Error(`Settings fetch failed: ${response.status}`);
  }
  return response.json();
}

/**
 * Save new settings to the ESP32 (persists to EEPROM)
 * POST /api/settings
 */
export async function saveSettingsToDevice(
  settings: Partial<DeviceSettings>
): Promise<ApiResponse> {
  const baseURL = getBaseURL();
  const response = await fetchWithTimeout(`${baseURL}/api/settings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(settings),
  });
  if (!response.ok) {
    throw new Error(`Settings save failed: ${response.status}`);
  }
  return response.json();
}

/**
 * Trigger a factory reset on the ESP32
 * POST /api/reset
 */
export async function factoryResetDevice(): Promise<ApiResponse> {
  const baseURL = getBaseURL();
  const response = await fetchWithTimeout(`${baseURL}/api/reset`, {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error(`Factory reset failed: ${response.status}`);
  }
  return response.json();
}

/**
 * Test connection to the ESP32 by attempting to fetch telemetry
 * Returns true if successful, false otherwise
 */
export async function testConnection(ip?: string): Promise<boolean> {
  try {
    const baseURL = ip
      ? ip.startsWith("http")
        ? ip
        : `http://${ip}`
      : getBaseURL();
    const response = await fetchWithTimeout(`${baseURL}/api/data`, {}, 3000);
    return response.ok;
  } catch {
    return false;
  }
}
