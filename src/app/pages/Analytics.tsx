import { BarChart3, LineChart as LineChartIcon, TrendingUp, Calendar, Clock, CalendarDays, WifiOff, Info } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useMPPTContext } from "../context/MPPTContext";
import { useMemo } from "react";

// Static demo data for weekly, monthly, and yearly views
// These require persistent storage (not available on ESP32) so they remain as illustrative placeholders
const weekData = [
  { day: "Mon", yield: 5.2 },
  { day: "Tue", yield: 4.8 },
  { day: "Wed", yield: 6.1 },
  { day: "Thu", yield: 3.5 },
  { day: "Fri", yield: 5.9 },
  { day: "Sat", yield: 6.5 },
  { day: "Sun", yield: 6.2 },
];

const monthData = [
  { week: "W1", yield: 38 },
  { week: "W2", yield: 42 },
  { week: "W3", yield: 35 },
  { week: "W4", yield: 40 },
];

const yearData = [
  { month: "Jan", yield: 160 },
  { month: "Feb", yield: 180 },
  { month: "Mar", yield: 210 },
  { month: "Apr", yield: 250 },
  { month: "May", yield: 280 },
  { month: "Jun", yield: 310 },
  { month: "Jul", yield: 320 },
  { month: "Aug", yield: 300 },
  { month: "Sep", yield: 270 },
  { month: "Oct", yield: 220 },
  { month: "Nov", yield: 170 },
  { month: "Dec", yield: 140 },
];

export function Analytics() {
  const { data, isConnected, powerHistory } = useMPPTContext();

  // Downsample power history for the chart (show every Nth point to avoid overcrowding)
  const chartData = useMemo(() => {
    if (powerHistory.length === 0) return [];
    const step = Math.max(1, Math.floor(powerHistory.length / 60));
    return powerHistory.filter((_, i) => i % step === 0);
  }, [powerHistory]);

  // Compute session metrics from power history
  const sessionMetrics = useMemo(() => {
    if (powerHistory.length === 0) return { peakPower: 0, avgPower: 0, sessionHours: 0 };
    const peakPower = Math.max(...powerHistory.map(r => r.power));
    const avgPower = powerHistory.reduce((sum, r) => sum + r.power, 0) / powerHistory.length;
    const sessionMs = powerHistory[powerHistory.length - 1].timestamp - powerHistory[0].timestamp;
    const sessionHours = sessionMs / (1000 * 60 * 60);
    return { peakPower, avgPower, sessionHours };
  }, [powerHistory]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <header className="border-b border-slate-800 pb-6">
        <h2 className="text-3xl font-bold tracking-tight text-slate-100 mb-1 flex items-center gap-3">
          <TrendingUp className="text-emerald-500 w-8 h-8" /> Energy Analytics
        </h2>
        <p className="text-slate-400 font-mono text-sm">Historical yield and performance metrics.</p>
      </header>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { 
            label: "Total Yield", 
            value: isConnected && data ? (data.kWh ?? 0).toFixed(1) : "--", 
            unit: "kWh", 
            icon: Clock, 
            color: "text-emerald-400", 
            bg: "bg-emerald-400/10", 
            border: "border-emerald-500/20",
            live: true
          },
          { 
            label: "Energy Savings", 
            value: isConnected && data ? (data.energySavings ?? 0).toFixed(2) : "--", 
            unit: "$", 
            icon: Calendar, 
            color: "text-cyan-400", 
            bg: "bg-cyan-400/10", 
            border: "border-cyan-500/20",
            live: true
          },
          { 
            label: "Peak Power", 
            value: isConnected && data ? (data.peakPower ?? 0).toFixed(0) : "--", 
            unit: "W", 
            icon: CalendarDays, 
            color: "text-indigo-400", 
            bg: "bg-indigo-400/10", 
            border: "border-indigo-500/20",
            live: true
          },
          { 
            label: "Session Avg", 
            value: sessionMetrics.avgPower > 0 ? sessionMetrics.avgPower.toFixed(0) : "--", 
            unit: "W", 
            icon: BarChart3, 
            color: "text-rose-400", 
            bg: "bg-rose-400/10", 
            border: "border-rose-500/20",
            live: powerHistory.length > 0
          },
        ].map((metric, i) => (
          <div key={`metric-${i}`} className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 backdrop-blur-md flex items-start gap-4 hover:bg-slate-800/50 transition-colors">
            <div className={`p-3 rounded-lg ${metric.bg} ${metric.border} border`}>
              <metric.icon className={`w-5 h-5 ${metric.color}`} />
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                {metric.label}
                {metric.live && isConnected && (
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400"></span>
                  </span>
                )}
              </p>
              <p className={`text-2xl font-mono ${metric.color} drop-shadow-[0_0_8px_currentColor]`}>
                {metric.value} <span className="text-sm opacity-60 ml-0.5">{metric.unit}</span>
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Live Power Chart */}
        <div className="xl:col-span-2 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md flex flex-col min-h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-slate-300 flex items-center gap-2">
              <LineChartIcon className="w-5 h-5 text-emerald-500" /> 
              {isConnected ? "Live Power Output (W)" : "Today's Energy Output (W)"}
            </h3>
            {isConnected && (
              <span className="text-xs font-mono text-emerald-400/60 flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
                </span>
                LIVE — {powerHistory.length} readings
              </span>
            )}
          </div>
          <div className="flex-1 min-h-[300px] w-full">
            {chartData.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%" id="chart-today">
                <LineChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                    itemStyle={{ color: '#34d399', fontFamily: 'monospace' }}
                    labelStyle={{ color: '#94a3b8' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="power"
                    stroke="#34d399"
                    strokeWidth={3}
                    dot={false}
                    activeDot={{ r: 6, fill: '#10b981', stroke: '#fff' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-500">
                {isConnected ? (
                  <>
                    <LineChartIcon className="w-12 h-12 mb-3 text-slate-700" />
                    <p className="font-mono text-sm">Collecting data points...</p>
                    <p className="text-xs text-slate-600 mt-1">Chart will appear after a few readings</p>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-12 h-12 mb-3 text-slate-700" />
                    <p className="font-mono text-sm">Connect to ESP32 for live data</p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Week Bar Chart */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md flex flex-col min-h-[250px]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-500" /> 7-Day Yield (kWh)
            </h3>
            <span className="text-[10px] font-mono text-slate-600 flex items-center gap-1">
              <Info className="w-3 h-3" /> SAMPLE DATA
            </span>
          </div>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%" id="chart-week">
              <BarChart data={weekData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: '#1e293b' }} contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }} />
                <Bar dataKey="yield" fill="#22d3ee" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Month Bar Chart */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md flex flex-col min-h-[250px]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-400" /> 4-Week Yield (kWh)
            </h3>
            <span className="text-[10px] font-mono text-slate-600 flex items-center gap-1">
              <Info className="w-3 h-3" /> SAMPLE DATA
            </span>
          </div>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%" id="chart-month">
              <BarChart data={monthData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="week" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: '#1e293b' }} contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }} />
                <Bar dataKey="yield" fill="#818cf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Yearly Bar Chart */}
        <div className="xl:col-span-2 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md flex flex-col min-h-[300px]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-rose-400" /> Yearly Yield (kWh)
            </h3>
            <span className="text-[10px] font-mono text-slate-600 flex items-center gap-1">
              <Info className="w-3 h-3" /> SAMPLE DATA
            </span>
          </div>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%" id="chart-year">
              <BarChart data={yearData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: '#1e293b' }} contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }} />
                <Bar dataKey="yield" fill="#fb7185" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
