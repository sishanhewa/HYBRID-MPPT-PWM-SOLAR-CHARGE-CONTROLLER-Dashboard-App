import { Zap, Sun, Battery, Thermometer, Fan, ArrowUpRight, ArrowDownRight, Activity, WifiOff } from "lucide-react";
import { useMPPTContext } from "../context/MPPTContext";

export function Dashboard() {
  const { data, isConnected, connectionStatus } = useMPPTContext();

  // Helper to safely format numbers
  const fmt = (val: number | undefined | null, decimals = 1): string => {
    if (val === undefined || val === null) return "--";
    return Number(val).toFixed(decimals);
  };

  const fmtInt = (val: number | undefined | null): string => {
    if (val === undefined || val === null) return "--";
    return Math.round(Number(val)).toString();
  };

  // Determine charge state styling
  const chargeStateColor = (() => {
    if (!data) return "text-slate-500";
    switch (data.chargeState) {
      case "BULK": return "text-emerald-400";
      case "ABSORB": return "text-amber-400";
      case "FLOAT": return "text-cyan-400";
      case "ERROR": return "text-red-400";
      case "NO BATTERY": return "text-red-400";
      case "LOW INPUT": return "text-amber-400";
      case "IDLE": return "text-slate-400";
      default: return "text-cyan-400";
    }
  })();

  const chargeStateBg = (() => {
    if (!data) return "rgba(100,116,139,0.1)";
    switch (data.chargeState) {
      case "BULK": return "rgba(52,211,153,0.1)";
      case "ABSORB": return "rgba(251,191,36,0.1)";
      case "FLOAT": return "rgba(34,211,238,0.1)";
      case "ERROR": return "rgba(239,68,68,0.15)";
      default: return "rgba(100,116,139,0.1)";
    }
  })();

  // Battery percentage for bar visualization
  const battPercent = data?.batteryPercent ?? 0;
  const battSegments = Math.round((battPercent / 100) * 16);

  // Current trend indicator
  const currentTrend = data && data.currentOutput > 0.5;

  // Fan status
  const fanActive = data?.fanStatus === 1;

  // Disconnected overlay
  if (!isConnected && connectionStatus === "disconnected") {
    return (
      <div className="space-y-6 max-w-7xl mx-auto pb-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-100 mb-1">Telemetry Dashboard</h2>
            <p className="text-slate-400 font-mono text-sm">Real-time MPPT status and metrics.</p>
          </div>
          <div className="flex items-center gap-2 bg-red-950/30 border border-red-900/50 rounded-lg px-4 py-2">
            <WifiOff className="w-4 h-4 text-red-400" />
            <span className="text-sm font-medium text-red-400 tracking-wider">DISCONNECTED</span>
          </div>
        </header>

        <div className="flex flex-col items-center justify-center py-20 text-center">
          <WifiOff className="w-16 h-16 text-slate-700 mb-4" />
          <h3 className="text-xl font-semibold text-slate-400 mb-2">No Controller Connected</h3>
          <p className="text-slate-500 font-mono text-sm max-w-md">
            Enter your ESP32's IP address in the connection panel on the left sidebar to start receiving live telemetry data.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-100 mb-1">Telemetry Dashboard</h2>
          <p className="text-slate-400 font-mono text-sm">Real-time MPPT status and metrics.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-800 rounded-lg px-4 py-2" style={{ boxShadow: `0 0 15px ${chargeStateBg}` }}>
            <span className="relative flex h-3 w-3">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${data?.chargeState === "ERROR" ? "bg-red-400" : data?.chargeState === "IDLE" ? "bg-slate-400" : "bg-cyan-400"}`}></span>
              <span className={`relative inline-flex rounded-full h-3 w-3 ${data?.chargeState === "ERROR" ? "bg-red-500" : data?.chargeState === "IDLE" ? "bg-slate-500" : "bg-cyan-500"}`}></span>
            </span>
            <span className={`text-sm font-medium tracking-wider ${chargeStateColor}`}>
              {data?.chargeState ?? "CONNECTING..."} {data?.chargeState && !["ERROR","IDLE","NO BATTERY","LOW INPUT"].includes(data.chargeState) ? "CHARGING" : ""}
            </span>
          </div>
          <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-800 rounded-lg px-4 py-2">
            <Zap className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-mono text-emerald-400">{fmtInt(data?.peakPower)}W PEAK</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Page #1: Overview Card */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md flex flex-col hover:border-slate-700 transition-colors">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-slate-300 flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-500" /> Overview
            </h3>
            <span className="text-xs font-mono bg-slate-800 text-slate-400 px-2 py-1 rounded">PG 1</span>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800/50">
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Solar Power</p>
              <p className="text-4xl font-mono text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">
                {fmtInt(data?.powerInput)}<span className="text-lg text-emerald-600 ml-1">W</span>
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <div className="bg-slate-950/50 rounded-xl p-3 border border-slate-800/50 flex-1 flex flex-col justify-center">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">Harvested</p>
                <p className="text-lg font-mono text-slate-200">{fmt(data?.kWh)}<span className="text-xs text-slate-500 ml-1">kWh</span></p>
              </div>
              <div className="bg-slate-950/50 rounded-xl p-3 border border-slate-800/50 flex-1 flex flex-col justify-center">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">Uptime</p>
                <p className="text-lg font-mono text-slate-200">{fmt(data?.daysRunning)}<span className="text-xs text-slate-500 ml-1">Days</span></p>
              </div>
            </div>
          </div>

          <div className="mt-auto grid grid-cols-3 gap-2 border-t border-slate-800/60 pt-4">
            <div>
              <p className="text-xs text-slate-500 mb-1">Battery</p>
              <p className="text-xl font-mono text-cyan-400">{fmtInt(data?.batteryPercent)}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Voltage</p>
              <p className="text-xl font-mono text-slate-300">{fmt(data?.voltageOutput)}V</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Current</p>
              <p className="text-xl font-mono text-slate-300 flex items-center gap-1">
                {fmt(data?.currentOutput)}A {currentTrend ? <ArrowUpRight className="w-3 h-3 text-emerald-500" /> : <ArrowDownRight className="w-3 h-3 text-slate-600" />}
              </p>
            </div>
          </div>
        </div>

        {/* Page #2: Solar & Battery Card */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md flex flex-col hover:border-slate-700 transition-colors">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-slate-300 flex items-center gap-2">
              <Sun className="w-5 h-5 text-amber-500" /> Solar & Array
            </h3>
            <span className="text-xs font-mono bg-slate-800 text-slate-400 px-2 py-1 rounded">PG 2</span>
          </div>

          <div className="flex gap-4 mb-6 h-[104px]">
             <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800/50 flex-1 flex flex-col justify-center relative overflow-hidden">
                <div className="absolute -right-4 -top-4 opacity-5">
                  <Sun className="w-24 h-24" />
                </div>
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Input Power</p>
                <p className="text-3xl font-mono text-emerald-400">
                  {fmtInt(data?.powerInput)}<span className="text-base text-emerald-600 ml-1">W</span>
                </p>
             </div>
             <div className="flex flex-col gap-2 w-1/3">
                <div className="bg-slate-950/50 rounded-xl px-3 py-2 border border-slate-800/50 flex-1 flex flex-col justify-center">
                  <p className="text-[10px] text-slate-500">Solar V</p>
                  <p className="text-base font-mono text-slate-200">{fmt(data?.voltageInput)}V</p>
                </div>
                <div className="bg-slate-950/50 rounded-xl px-3 py-2 border border-slate-800/50 flex-1 flex flex-col justify-center">
                  <p className="text-[10px] text-slate-500">Solar I</p>
                  <p className="text-base font-mono text-slate-200">{fmt(data?.currentInput)}A</p>
                </div>
             </div>
          </div>

          <div className="mt-auto grid grid-cols-3 gap-2 border-t border-slate-800/60 pt-4">
            <div>
              <p className="text-xs text-slate-500 mb-1">Battery</p>
              <p className="text-xl font-mono text-cyan-400">{fmtInt(data?.batteryPercent)}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Voltage</p>
              <p className="text-xl font-mono text-slate-300">{fmt(data?.voltageOutput)}V</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Current</p>
              <p className="text-xl font-mono text-slate-300 flex items-center gap-1">
                {fmt(data?.currentOutput)}A {currentTrend ? <ArrowUpRight className="w-3 h-3 text-emerald-500" /> : <ArrowDownRight className="w-3 h-3 text-slate-600" />}
              </p>
            </div>
          </div>
        </div>

        {/* Page #3: Battery Health Card */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md flex flex-col hover:border-slate-700 transition-colors">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-slate-300 flex items-center gap-2">
              <Battery className="w-5 h-5 text-cyan-500" /> Battery Health
            </h3>
            <span className="text-xs font-mono bg-slate-800 text-slate-400 px-2 py-1 rounded">PG 3</span>
          </div>

          <div className="flex items-end justify-between mb-4">
            <div>
              <p className="text-sm text-slate-400">State of Charge</p>
              <p className="text-5xl font-mono text-cyan-400 drop-shadow-[0_0_12px_rgba(34,211,238,0.3)]">{fmtInt(data?.batteryPercent)}%</p>
            </div>
            <div className="text-right">
               <p className="text-xs text-slate-500">Solar Power: <span className="text-slate-300 font-mono">{fmtInt(data?.powerInput)}W</span></p>
               <p className="text-xs text-slate-500">Harvested: <span className="text-slate-300 font-mono">{fmt(data?.kWh)}kWh</span></p>
            </div>
          </div>

          <div className="mt-auto">
            <div className="flex justify-between text-[10px] text-slate-500 mb-2 font-mono">
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>
            <div className="flex gap-1 h-8 bg-slate-950/80 p-1.5 rounded-lg border border-slate-800/80">
              {Array.from({ length: 16 }).map((_, i) => {
                const isActive = i < battSegments;
                return (
                  <div
                    key={i}
                    className={`flex-1 rounded-sm transition-all duration-500 ${
                      isActive 
                        ? i < 4 ? "bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.5)]" 
                        : i < 8 ? "bg-amber-500 shadow-[0_0_5px_rgba(245,158,11,0.5)]"
                        : "bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]"
                        : "bg-slate-800"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Page #4: Thermal Card */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md flex flex-col hover:border-slate-700 transition-colors">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-slate-300 flex items-center gap-2">
              <Thermometer className="w-5 h-5 text-rose-500" /> Thermal Subsystem
            </h3>
            <span className="text-xs font-mono bg-slate-800 text-slate-400 px-2 py-1 rounded">PG 4</span>
          </div>

          <div className="flex-1 grid grid-cols-2 gap-4">
            <div className="bg-slate-950/50 rounded-xl p-5 border border-slate-800/50 flex flex-col items-center justify-center relative overflow-hidden group">
              <Thermometer className="absolute opacity-5 w-24 h-24 -left-4 -bottom-4 group-hover:scale-110 transition-transform" />
              <p className="text-sm text-slate-400 uppercase tracking-wider mb-2 relative z-10">MPPT Temp</p>
              <div className="flex items-start">
                 <p className={`text-5xl font-mono relative z-10 ${
                   (data?.temperature ?? 0) > 80 ? "text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]" :
                   (data?.temperature ?? 0) > 60 ? "text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.4)]" :
                   "text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.4)]"
                 }`}>{fmtInt(data?.temperature)}</p>
                 <span className="text-xl text-rose-600 mt-1 font-mono">°C</span>
              </div>
            </div>

            <div className="bg-slate-950/50 rounded-xl p-5 border border-slate-800/50 flex flex-col items-center justify-center">
              <p className="text-sm text-slate-400 uppercase tracking-wider mb-3">Fan Status</p>
              <div className="flex flex-col items-center gap-3">
                <Fan className={`w-10 h-10 ${
                  fanActive 
                    ? "text-cyan-500 animate-[spin_2s_linear_infinite] drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]"
                    : "text-slate-600"
                }`} />
                <span className={`px-3 py-1 rounded-full text-xs font-mono border ${
                  fanActive
                    ? "bg-cyan-950 text-cyan-400 border-cyan-900"
                    : "bg-slate-900 text-slate-500 border-slate-800"
                }`}>
                  {fanActive ? "ACTIVE" : "INACTIVE"}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
