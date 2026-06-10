import { useState, useEffect, useCallback } from "react";
import { AlertTriangle, Save, Settings as SettingsIcon, RotateCcw, X, CheckCircle2, Loader2, WifiOff, RefreshCw } from "lucide-react";
import { useMPPTContext } from "../context/MPPTContext";
import { fetchSettings, saveSettingsToDevice, factoryResetDevice, type DeviceSettings } from "../services/mpptService";

export function Settings() {
  const { isConnected, data, esp32IP } = useMPPTContext();

  // Form state - initialized from device
  const [mpptMode, setMpptMode] = useState(1);
  const [outputMode, setOutputMode] = useState(1);
  const [maxBatteryV, setMaxBatteryV] = useState(27.3);
  const [minBatteryV, setMinBatteryV] = useState(22.4);
  const [chargingCurrent, setChargingCurrent] = useState(20);
  const [enableFan, setEnableFan] = useState(true);
  const [enableWiFi, setEnableWiFi] = useState(true);
  const [fanTemp, setFanTemp] = useState(60);
  const [shutdownTemp, setShutdownTemp] = useState(90);
  const [backlightSleep, setBacklightSleep] = useState(0);
  const [batteryType, setBatteryType] = useState("Li-ion");

  // UI state
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetStep, setResetStep] = useState(0);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  // Load settings from device
  const loadDeviceSettings = useCallback(async () => {
    if (!isConnected) return;
    setLoading(true);
    try {
      const settings: DeviceSettings = await fetchSettings();
      setMpptMode(settings.MPPT_Mode);
      setOutputMode(settings.output_Mode);
      setMaxBatteryV(settings.voltageBatteryMax);
      setMinBatteryV(settings.voltageBatteryMin);
      setChargingCurrent(settings.currentCharging);
      setEnableFan(!!settings.enableFan);
      setEnableWiFi(!!settings.enableWiFi);
      setFanTemp(settings.temperatureFan);
      setShutdownTemp(settings.temperatureMax);
      setBacklightSleep(settings.backlightSleepMode);
      setSettingsLoaded(true);
    } catch (err) {
      console.error("Failed to load settings:", err);
    } finally {
      setLoading(false);
    }
  }, [isConnected]);

  // Auto-load settings when connected
  useEffect(() => {
    if (isConnected && !settingsLoaded) {
      loadDeviceSettings();
    }
  }, [isConnected, settingsLoaded, loadDeviceSettings]);

  // Also populate from telemetry data as fallback
  useEffect(() => {
    if (data && !settingsLoaded) {
      setMpptMode(data.MPPT_Mode);
      setOutputMode(data.output_Mode);
      setMaxBatteryV(data.voltageBatteryMax);
      setMinBatteryV(data.voltageBatteryMin);
      setChargingCurrent(data.currentCharging);
      setEnableFan(!!data.enableFan);
      setEnableWiFi(!!data.enableWiFi);
      setFanTemp(data.temperatureFan);
      setShutdownTemp(data.temperatureMax);
      setBacklightSleep(data.backlightSleepMode);
    }
  }, [data, settingsLoaded]);

  // Save settings to device
  const handleSave = async () => {
    setSaving(true);
    setSaveSuccess(false);
    setSaveError("");
    try {
      await saveSettingsToDevice({
        MPPT_Mode: mpptMode,
        output_Mode: outputMode,
        voltageBatteryMax: maxBatteryV,
        voltageBatteryMin: minBatteryV,
        currentCharging: chargingCurrent,
        enableFan: enableFan ? 1 : 0,
        enableWiFi: enableWiFi ? 1 : 0,
        temperatureFan: fanTemp,
        temperatureMax: shutdownTemp,
        backlightSleepMode: backlightSleep,
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Failed to save settings");
      setTimeout(() => setSaveError(""), 5000);
    } finally {
      setSaving(false);
    }
  };

  // Factory reset handler
  const handleReset = async () => {
    if (resetStep === 0) {
      setResetStep(1);
    } else if (resetStep === 1) {
      try {
        await factoryResetDevice();
        setResetStep(2);
        setSettingsLoaded(false); // Force reload after reset
        setTimeout(() => {
          setShowResetModal(false);
          setResetStep(0);
          loadDeviceSettings();
        }, 2000);
      } catch (err) {
        console.error("Reset failed:", err);
        setResetStep(0);
        setShowResetModal(false);
      }
    }
  };

  // Disconnected state
  if (!isConnected) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto pb-10">
        <header className="border-b border-slate-800 pb-6">
          <h2 className="text-3xl font-bold tracking-tight text-slate-100 mb-1 flex items-center gap-3">
            <SettingsIcon className="text-slate-400 w-8 h-8" /> System Configuration
          </h2>
          <p className="text-slate-400 font-mono text-sm">Main Settings Menu (PG 5)</p>
        </header>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <WifiOff className="w-16 h-16 text-slate-700 mb-4" />
          <h3 className="text-xl font-semibold text-slate-400 mb-2">Not Connected</h3>
          <p className="text-slate-500 font-mono text-sm max-w-md">
            Connect to your ESP32 to view and modify device settings. Changes will be saved directly to the controller's EEPROM.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      <header className="border-b border-slate-800 pb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-100 mb-1 flex items-center gap-3">
              <SettingsIcon className="text-slate-400 w-8 h-8" /> System Configuration
            </h2>
            <p className="text-slate-400 font-mono text-sm">Main Settings Menu (PG 5) — {esp32IP}</p>
          </div>
          <button
            onClick={loadDeviceSettings}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-mono transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            {loading ? "LOADING..." : "RELOAD"}
          </button>
        </div>
      </header>

      {/* Warning Banner */}
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex items-start gap-4">
        <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
        <div>
          <h4 className="text-amber-500 font-semibold uppercase tracking-wider text-sm mb-1">Safety Notice</h4>
          <p className="text-amber-400/80 text-sm font-mono">
            Changes are sent directly to the ESP32 controller and saved to EEPROM. Ensure all parameters are correct before saving.
          </p>
        </div>
      </div>

      {/* Success/Error Banners */}
      {saveSuccess && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 flex items-center gap-3 animate-in slide-in-from-top-2 duration-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <p className="text-emerald-400 text-sm font-mono">Settings saved successfully to EEPROM</p>
        </div>
      )}
      {saveError && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-center gap-3 animate-in slide-in-from-top-2 duration-300">
          <AlertTriangle className="w-5 h-5 text-red-400" />
          <p className="text-red-400 text-sm font-mono">{saveError}</p>
        </div>
      )}

      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
        <form className="space-y-8" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          
          {/* Section: Charging Profile */}
          <div>
            <h3 className="text-lg font-semibold text-slate-300 border-b border-slate-800 pb-2 mb-4">Charging Profile</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="space-y-2">
                <label className="text-sm text-slate-400 uppercase tracking-wider">Battery Type</label>
                <select 
                  value={batteryType}
                  onChange={(e) => setBatteryType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none appearance-none"
                >
                  <option value="Li-ion">Li-ion</option>
                  <option value="LiFePO4">LiFePO4</option>
                  <option value="Lead Acid">Lead Acid</option>
                  <option value="Nickel Cadmium">Nickel Cadmium</option>
                  <option value="Li-polymer">Li-polymer</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-slate-400 uppercase tracking-wider">Backlight Sleep</label>
                <select 
                  value={backlightSleep}
                  onChange={(e) => setBacklightSleep(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none appearance-none"
                >
                  <option value={0}>Never</option>
                  <option value={1}>10 Seconds</option>
                  <option value={2}>5 Minutes</option>
                  <option value={3}>1 Hour</option>
                  <option value={4}>6 Hours</option>
                  <option value={5}>12 Hours</option>
                  <option value={6}>1 Day</option>
                  <option value={7}>3 Days</option>
                  <option value={8}>1 Week</option>
                  <option value={9}>1 Month</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-slate-400 uppercase tracking-wider">Supply Algorithm</label>
                <div className="flex flex-col gap-3 mt-2">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="radio" 
                      name="algorithm" 
                      checked={mpptMode === 1} 
                      onChange={() => setMpptMode(1)}
                      className="hidden peer" 
                    />
                    <div className="w-5 h-5 rounded-full border border-slate-600 peer-checked:border-emerald-500 peer-checked:bg-emerald-500/20 flex items-center justify-center transition-colors">
                      <div className={`w-2.5 h-2.5 rounded-full bg-emerald-500 transition-opacity ${mpptMode === 1 ? "opacity-100" : "opacity-0"}`} />
                    </div>
                    <span className="text-slate-300 font-mono group-hover:text-emerald-400 transition-colors">MPPT + CC-CV</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="radio" 
                      name="algorithm" 
                      checked={mpptMode === 0} 
                      onChange={() => setMpptMode(0)}
                      className="hidden peer" 
                    />
                    <div className="w-5 h-5 rounded-full border border-slate-600 peer-checked:border-emerald-500 peer-checked:bg-emerald-500/20 flex items-center justify-center transition-colors">
                      <div className={`w-2.5 h-2.5 rounded-full bg-emerald-500 transition-opacity ${mpptMode === 0 ? "opacity-100" : "opacity-0"}`} />
                    </div>
                    <span className="text-slate-300 font-mono group-hover:text-emerald-400 transition-colors">CC-CV Only</span>
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-slate-400 uppercase tracking-wider">Operation Mode</label>
                <div className="flex flex-col gap-3 mt-2">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="radio" 
                      name="op_mode" 
                      checked={outputMode === 1} 
                      onChange={() => setOutputMode(1)}
                      className="hidden peer" 
                    />
                    <div className="w-5 h-5 rounded-full border border-slate-600 peer-checked:border-emerald-500 peer-checked:bg-emerald-500/20 flex items-center justify-center transition-colors">
                      <div className={`w-2.5 h-2.5 rounded-full bg-emerald-500 transition-opacity ${outputMode === 1 ? "opacity-100" : "opacity-0"}`} />
                    </div>
                    <span className="text-slate-300 font-mono group-hover:text-emerald-400 transition-colors">Charger Mode</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="radio" 
                      name="op_mode" 
                      checked={outputMode === 0} 
                      onChange={() => setOutputMode(0)}
                      className="hidden peer" 
                    />
                    <div className="w-5 h-5 rounded-full border border-slate-600 peer-checked:border-emerald-500 peer-checked:bg-emerald-500/20 flex items-center justify-center transition-colors">
                      <div className={`w-2.5 h-2.5 rounded-full bg-emerald-500 transition-opacity ${outputMode === 0 ? "opacity-100" : "opacity-0"}`} />
                    </div>
                    <span className="text-slate-300 font-mono group-hover:text-emerald-400 transition-colors">PSU Mode</span>
                  </label>
                </div>
              </div>

            </div>
          </div>

          {/* Section: Voltage & Current Limits */}
          <div>
            <h3 className="text-lg font-semibold text-slate-300 border-b border-slate-800 pb-2 mb-4">Limits & Protection</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="space-y-2">
                <label className="text-sm text-slate-400 uppercase tracking-wider">Max Battery V</label>
                <div className="relative">
                  <input 
                    type="number" 
                    min="0" max="50" 
                    value={maxBatteryV} 
                    step="0.1" 
                    onChange={(e) => setMaxBatteryV(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-emerald-400 font-mono text-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none pr-10" 
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 font-mono">V</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-slate-400 uppercase tracking-wider">Min Battery V</label>
                <div className="relative">
                  <input 
                    type="number" 
                    min="0" max="50" 
                    value={minBatteryV} 
                    step="0.1" 
                    onChange={(e) => setMinBatteryV(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-cyan-400 font-mono text-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none pr-10" 
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 font-mono">V</span>
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <div className="flex justify-between">
                  <label className="text-sm text-slate-400 uppercase tracking-wider">Charging Current Limit</label>
                  <span className={`font-mono font-bold ${chargingCurrent > 35 ? 'text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'text-slate-300'}`}>{chargingCurrent} A</span>
                </div>
                <input 
                  type="range" 
                  min="0" max="50" 
                  value={chargingCurrent}
                  onChange={(e) => setChargingCurrent(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                {chargingCurrent > 35 && (
                  <p className="text-xs text-red-400 flex items-center gap-1 mt-2">
                    <AlertTriangle className="w-3 h-3" /> Warning: Currents above 35A may cause accelerated wear.
                  </p>
                )}
              </div>

            </div>
          </div>

          {/* Section: Thermal & Features */}
          <div>
            <h3 className="text-lg font-semibold text-slate-300 border-b border-slate-800 pb-2 mb-4">Thermal & Peripherals</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8">
              
              <div className="flex items-center justify-between p-4 bg-slate-950/50 rounded-xl border border-slate-800/50">
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-slate-200 uppercase tracking-wider">Fan Controller</span>
                  <span className="text-xs text-slate-500 font-mono">Enable active cooling</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={enableFan} 
                    onChange={(e) => setEnableFan(e.target.checked)}
                    className="sr-only peer" 
                  />
                  <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-950/50 rounded-xl border border-slate-800/50">
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-slate-200 uppercase tracking-wider">WiFi Module</span>
                  <span className="text-xs text-slate-500 font-mono">Enable ESP32 Telemetry</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={enableWiFi} 
                    onChange={(e) => setEnableWiFi(e.target.checked)}
                    className="sr-only peer" 
                  />
                  <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                </label>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="text-sm text-slate-400 uppercase tracking-wider">Fan Activation Temp</label>
                  <span className="font-mono text-cyan-400">{fanTemp} °C</span>
                </div>
                <input 
                  type="range" 
                  min="0" max="120" 
                  value={fanTemp}
                  onChange={(e) => setFanTemp(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="text-sm text-slate-400 uppercase tracking-wider">System Shutdown Temp</label>
                  <span className="font-mono text-rose-400">{shutdownTemp} °C</span>
                </div>
                <input 
                  type="range" 
                  min="0" max="120" 
                  value={shutdownTemp}
                  onChange={(e) => setShutdownTemp(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
                />
              </div>

            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-800">
            <button 
              type="button"
              onClick={() => setShowResetModal(true)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 rounded-lg font-mono transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              FACTORY RESET
            </button>
            <button 
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg font-mono shadow-[0_0_15px_rgba(52,211,153,0.4)] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  SAVING...
                </>
              ) : saveSuccess ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  SAVED!
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  SAVE CONFIGURATION
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <footer className="text-center pt-8 pb-4">
        <p className="text-slate-500 font-mono text-xs uppercase tracking-widest">MPPT Solar Charge Controller - D/ENG/24/0026/EE</p>
      </footer>

      {/* Reset Modal Overlay */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            {resetStep < 2 ? (
              <>
                <button 
                  onClick={() => { setShowResetModal(false); setResetStep(0); }}
                  className="absolute top-4 right-4 text-slate-500 hover:text-slate-300"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
                  <AlertTriangle className="w-6 h-6 text-red-500" />
                </div>
                <h3 className="text-xl font-bold text-slate-100 mb-2">Factory Reset</h3>
                <p className="text-slate-400 font-mono text-sm mb-6">
                  {resetStep === 0 
                    ? "Are you sure you want to reset the device to factory defaults? All custom configurations will be lost."
                    : "This action cannot be undone. Press confirm to proceed with the factory reset."
                  }
                </p>
                <div className="flex gap-3">
                  <button 
                    onClick={() => { setShowResetModal(false); setResetStep(0); }}
                    className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-mono text-sm transition-colors"
                  >
                    CANCEL
                  </button>
                  <button 
                    onClick={handleReset}
                    className="flex-1 py-2.5 bg-red-500 hover:bg-red-400 text-white rounded-lg font-mono font-bold text-sm shadow-[0_0_10px_rgba(239,68,68,0.3)] transition-colors"
                  >
                    {resetStep === 0 ? "PRESS SELECT" : "CONFIRM RESET"}
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-6">
                <CheckCircle2 className="w-16 h-16 text-emerald-500 mb-4" />
                <h3 className="text-xl font-bold text-slate-100 mb-2">Reset Complete</h3>
                <p className="text-slate-400 font-mono text-sm text-center">
                  Device has been restored to factory defaults. Reloading settings...
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
