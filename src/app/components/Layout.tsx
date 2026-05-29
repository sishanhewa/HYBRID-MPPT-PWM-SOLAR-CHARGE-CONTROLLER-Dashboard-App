import { Outlet, NavLink } from "react-router";
import { Activity, BarChart2, Settings, Cloud, CloudOff, Loader2, Link as LinkIcon, Unplug, Database } from "lucide-react";
import { useState } from "react";
import { useMPPTContext } from "../context/MPPTContext";

export function Layout() {
  const { connectionStatus, isConnected, config, connectToCloud, disconnect, error } = useMPPTContext();
  const [urlInput, setUrlInput] = useState(config.url);
  const [keyInput, setKeyInput] = useState(config.key);
  const [isConnecting, setIsConnecting] = useState(false);
  const [showConnPanel, setShowConnPanel] = useState(!config.url || !config.key);
  const [connError, setConnError] = useState("");

  const handleConnect = async () => {
    if (!urlInput.trim() || !keyInput.trim()) return;
    setIsConnecting(true);
    setConnError("");
    const success = await connectToCloud(urlInput.trim(), keyInput.trim());
    setIsConnecting(false);
    if (success) {
      setShowConnPanel(false);
    } else {
      setConnError("Could not connect to Supabase project");
    }
  };

  const handleDisconnect = () => {
    disconnect();
    setUrlInput("");
    setKeyInput("");
    setShowConnPanel(true);
    setConnError("");
  };

  const statusColor = connectionStatus === "connected"
    ? "text-emerald-400"
    : connectionStatus === "connecting"
    ? "text-amber-400"
    : "text-red-400";

  const statusBgColor = connectionStatus === "connected"
    ? "bg-emerald-400"
    : connectionStatus === "connecting"
    ? "bg-amber-400"
    : "bg-red-400";

  const statusText = connectionStatus === "connected"
    ? "CLOUD SYNC"
    : connectionStatus === "connecting"
    ? "CONNECTING..."
    : "OFFLINE";

  // Hide the middle part of the key for security
  const maskedKey = isConnected && config.key 
    ? `${config.key.substring(0, 10)}...${config.key.substring(config.key.length - 4)}`
    : "";

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 font-sans overflow-hidden selection:bg-emerald-500/30">
      {/* Sidebar - Desktop */}
      <aside className="w-64 border-r border-slate-800 bg-slate-950/50 backdrop-blur-xl hidden md:flex flex-col justify-between p-4">
        <div>
          <div className="flex items-center gap-3 px-2 py-4 mb-6 text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]">
            <Activity className="w-8 h-8" />
            <div>
              <h1 className="text-xl font-bold tracking-tight">Mission Control</h1>
              <p className="text-xs text-slate-400 font-mono tracking-wider">v3.0.0 CLOUD</p>
            </div>
          </div>

          <nav className="space-y-1">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                  isActive
                    ? "bg-slate-800 text-white shadow-[inset_2px_0_0_0_#34d399]"
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                }`
              }
            >
              <Activity className="w-5 h-5" />
              <span className="font-medium">Dashboard</span>
            </NavLink>
            <NavLink
              to="/analytics"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                  isActive
                    ? "bg-slate-800 text-white shadow-[inset_2px_0_0_0_#34d399]"
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                }`
              }
            >
              <BarChart2 className="w-5 h-5" />
              <span className="font-medium">Analytics</span>
            </NavLink>
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                  isActive
                    ? "bg-slate-800 text-white shadow-[inset_2px_0_0_0_#34d399]"
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                }`
              }
            >
              <Settings className="w-5 h-5" />
              <span className="font-medium">Settings</span>
            </NavLink>
          </nav>
        </div>

        {/* Connection Status Panel */}
        <div className="space-y-3">
          {/* Connection Status Badge */}
          <button
            onClick={() => setShowConnPanel(!showConnPanel)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer"
          >
            {connectionStatus === "connected" ? (
              <Cloud className={`w-4 h-4 ${statusColor}`} />
            ) : connectionStatus === "connecting" ? (
              <Loader2 className={`w-4 h-4 ${statusColor} animate-spin`} />
            ) : (
              <CloudOff className={`w-4 h-4 ${statusColor}`} />
            )}
            <div className="flex-1 text-left">
              <p className={`text-xs font-mono font-bold tracking-wider ${statusColor}`}>{statusText}</p>
              {isConnected && (
                <p className="text-[10px] text-slate-500 font-mono truncate max-w-[120px]">Supabase Realtime</p>
              )}
            </div>
            <span className="relative flex h-2.5 w-2.5">
              {connectionStatus === "connected" && (
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${statusBgColor} opacity-75`}></span>
              )}
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${statusBgColor}`}></span>
            </span>
          </button>

          {/* Connection Config Panel */}
          {showConnPanel && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-3 animate-in slide-in-from-bottom-2 duration-200">
              <div className="flex items-center gap-2 text-xs text-slate-400 font-mono uppercase tracking-wider">
                <Database className="w-3 h-3" />
                Supabase Config
              </div>
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Project URL (https://xyz...)"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-emerald-400 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
                />
                <input
                  type="password"
                  placeholder="Anon Public Key"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleConnect()}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-emerald-400 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>
              {connError && (
                <p className="text-[10px] text-red-400 font-mono leading-tight">{connError}</p>
              )}
              {error && !connError && connectionStatus === "disconnected" && (
                <p className="text-[10px] text-red-400/60 font-mono leading-tight">{error}</p>
              )}
              <div className="flex gap-2">
                {isConnected ? (
                  <button
                    onClick={handleDisconnect}
                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs font-mono transition-colors"
                  >
                    <Unplug className="w-3 h-3" />
                    DISCONNECT
                  </button>
                ) : (
                  <button
                    onClick={handleConnect}
                    disabled={isConnecting || !urlInput.trim() || !keyInput.trim()}
                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-mono transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {isConnecting ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Cloud className="w-3 h-3" />
                    )}
                    {isConnecting ? "CONNECTING..." : "CONNECT"}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900/20 via-slate-950 to-slate-950 pointer-events-none" />
        <div className="flex-1 overflow-y-auto z-10 p-4 md:p-8 custom-scrollbar">
          <Outlet />
        </div>
        
        {/* Mobile Nav */}
        <nav className="md:hidden flex border-t border-slate-800 bg-slate-950 p-2 justify-around z-20 shrink-0">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `flex flex-col items-center p-2 rounded-lg ${
                isActive ? "text-emerald-400" : "text-slate-400"
              }`
            }
          >
            <Activity className="w-6 h-6" />
            <span className="text-[10px] mt-1">Dash</span>
          </NavLink>
          <NavLink
            to="/analytics"
            className={({ isActive }) =>
              `flex flex-col items-center p-2 rounded-lg ${
                isActive ? "text-emerald-400" : "text-slate-400"
              }`
            }
          >
            <BarChart2 className="w-6 h-6" />
            <span className="text-[10px] mt-1">Analytics</span>
          </NavLink>
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex flex-col items-center p-2 rounded-lg ${
                isActive ? "text-emerald-400" : "text-slate-400"
              }`
            }
          >
            <Settings className="w-6 h-6" />
            <span className="text-[10px] mt-1">Settings</span>
          </NavLink>
          {/* Mobile connection indicator */}
          <button
            onClick={() => setShowConnPanel(!showConnPanel)}
            className={`flex flex-col items-center p-2 rounded-lg ${statusColor}`}
          >
            {isConnected ? <Cloud className="w-6 h-6" /> : <CloudOff className="w-6 h-6" />}
            <span className="text-[10px] mt-1">{isConnected ? "Cloud" : "Offline"}</span>
          </button>
        </nav>

        {/* Mobile Connection Panel Overlay */}
        {showConnPanel && (
          <div className="md:hidden fixed inset-x-0 bottom-16 z-30 p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-slate-400 font-mono uppercase tracking-wider">
                  <Database className="w-3 h-3" />
                  Supabase Config
                </div>
                <span className={`text-xs font-mono font-bold ${statusColor}`}>{statusText}</span>
              </div>
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Project URL"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-emerald-400 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <input
                  type="password"
                  placeholder="Anon Key"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-emerald-400 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <div className="flex gap-2 pt-2">
                  {isConnected ? (
                    <button onClick={handleDisconnect} className="flex-1 py-2 bg-red-500/10 text-red-400 border border-red-500/30 rounded-lg text-xs font-mono flex justify-center items-center gap-2">
                      <Unplug className="w-4 h-4" /> DISCONNECT
                    </button>
                  ) : (
                    <button
                      onClick={handleConnect}
                      disabled={isConnecting || !urlInput.trim() || !keyInput.trim()}
                      className="flex-1 py-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-mono flex justify-center items-center gap-2 disabled:opacity-40"
                    >
                      {isConnecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Cloud className="w-4 h-4" />}
                      {isConnecting ? "CONNECTING..." : "CONNECT"}
                    </button>
                  )}
                </div>
              </div>
              {(connError || error) && (
                <p className="text-xs text-red-400 font-mono">{connError || error}</p>
              )}
            </div>
          </div>
        )}
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #334155;
          border-radius: 20px;
        }
      `}</style>
    </div>
  );
}
