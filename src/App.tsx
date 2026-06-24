import React, { useState, useEffect } from "react";
import { 
  BarChart3, RefreshCw, Layers, Terminal, Sparkles, 
  HelpCircle, ShieldCheck, Play, ArrowUpRight, Github, HelpCircle as HelpIcon, Flame
} from "lucide-react";
import { DashboardStats } from "./types";
import DashboardOverview from "./components/DashboardOverview";
import FunnelVisualizer from "./components/FunnelVisualizer";
import EventSimulator from "./components/EventSimulator";
import AIAnalyst from "./components/AIAnalyst";

type Tab = "dashboard" | "funnel" | "simulator" | "ai";

export default function App() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" } | null>(null);

  // Helper to show temporary feedback notifications
  const showToast = (message: string, type: "success" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Fetch metrics from Express backend
  const fetchStats = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/stats");
      if (!res.ok) {
        throw new Error(`Failed to load server stats. Status: ${res.status}`);
      }
      const data = await res.json();
      setStats(data);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Could not reach the server analytics backend.");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Fetch stats on mount
  useEffect(() => {
    fetchStats();
    
    // Set up a 4-second active polling loop to simulate real-time analytics updates
    const pollInterval = setInterval(() => {
      fetchStats(true);
    }, 4000);

    return () => clearInterval(pollInterval);
  }, []);

  // Post single track event
  const handleSimulateSingle = async (path: string, type: string, extra?: Record<string, string>) => {
    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          path,
          referrer: extra?.referrer || "direct",
          browser: extra?.browser || "Chrome",
          country: extra?.country || "US",
          value: extra?.value ? Number(extra.value) : undefined
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to post simulation event.");
      }

      showToast(`Logged event ${type.toUpperCase()} on path ${path}`, "success");
      // Instantly trigger refetch for responsive feel
      fetchStats(true);
    } catch (err: any) {
      showToast(err.message || "Failed to log event.", "info");
    }
  };

  // Post bulk simulation trigger
  const handleSimulateBulk = async (count: number) => {
    setIsSimulating(true);
    try {
      const response = await fetch("/api/events/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count }),
      });

      if (!response.ok) {
        throw new Error("Failed to start bulk simulator.");
      }

      showToast(`Bulk simulator loaded +${count} random traffic events`, "success");
      fetchStats(true);
    } catch (err: any) {
      showToast(err.message || "Failed to run simulation.", "info");
    } finally {
      setIsSimulating(false);
    }
  };

  // Clear analytics records
  const handleClearEvents = async () => {
    if (!window.confirm("Are you sure you want to clear all active analytics data logs?")) {
      return;
    }
    try {
      const response = await fetch("/api/events/clear", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Failed to clear database logs.");
      }

      showToast("Cleared all active events in-memory. Resetting dashboard to blank.", "info");
      fetchStats();
    } catch (err: any) {
      showToast(err.message || "Failed to clear logs.", "info");
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-white">
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0f172a] text-slate-100 text-xs px-4 py-3 rounded-2xl shadow-xl border border-indigo-500/30 flex items-center gap-2 animate-bounce">
          <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-md shadow-indigo-500/50"></div>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Primary Top Bar */}
      <header className="bg-[#020617]/85 border-b border-slate-800 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo & Info */}
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-600/15">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-sm tracking-tight text-white font-display">Vortex Analytics</h1>
              <span className="text-[10px] text-slate-500 font-medium font-mono">Bento Demo Platform</span>
            </div>
          </div>

          {/* Quick Simulation controls on header */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSimulateBulk(25)}
              disabled={isSimulating}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 hover:text-white font-semibold text-xs rounded-xl transition-all cursor-pointer shadow-sm shadow-black/10"
            >
              <Flame className="w-3.5 h-3.5 text-indigo-400" />
              <span>Simulate 25 Visitors</span>
            </button>

            <button
              onClick={() => fetchStats()}
              className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-900 rounded-lg cursor-pointer transition-colors border border-transparent hover:border-slate-800"
              title="Refresh Stats"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-indigo-400" : ""}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Navigation Tabs and Section Switch */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0f172a] border border-slate-800/80 p-2 rounded-2xl shadow-lg">
          <div className="flex flex-wrap items-center gap-1">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all ${
                activeTab === "dashboard" 
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" 
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/30"
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Dashboard Overview</span>
            </button>

            <button
              onClick={() => setActiveTab("funnel")}
              className={`px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all ${
                activeTab === "funnel" 
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" 
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/30"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Funnel & Goals</span>
            </button>

            <button
              onClick={() => setActiveTab("simulator")}
              className={`px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all ${
                activeTab === "simulator" 
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" 
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/30"
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Event Simulator</span>
            </button>

            <button
              onClick={() => setActiveTab("ai")}
              className={`px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all ${
                activeTab === "ai" 
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/20" 
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/30"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>AI Analyst</span>
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-slate-500 text-xs">
            <span>In-memory database engine</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
        </div>

        {/* Loading / Error / Render Switch */}
        {error ? (
          <div className="bg-rose-950/20 border border-rose-900/50 rounded-3xl p-8 text-center max-w-lg mx-auto space-y-4 my-12">
            <h3 className="font-bold text-rose-400 font-display">Connection Failed</h3>
            <p className="text-xs text-rose-300">{error}</p>
            <button 
              onClick={() => fetchStats()} 
              className="px-5 py-2.5 bg-rose-900/30 hover:bg-rose-900/50 text-rose-200 border border-rose-800 font-semibold text-xs rounded-xl transition-all cursor-pointer"
            >
              Retry Handshake
            </button>
          </div>
        ) : loading && !stats ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
            <p className="text-xs font-semibold text-slate-400 font-display">Powering Vortex Database Engine...</p>
          </div>
        ) : stats ? (
          <div className="min-h-[480px]">
            {activeTab === "dashboard" && (
              <DashboardOverview 
                stats={stats} 
                onSimulateSingle={handleSimulateSingle} 
              />
            )}
            
            {activeTab === "funnel" && (
              <FunnelVisualizer 
                funnelData={stats.funnelData} 
                onTriggerFunnelHit={handleSimulateSingle} 
              />
            )}

            {activeTab === "simulator" && (
              <EventSimulator 
                events={stats.events}
                onSimulateBulk={handleSimulateBulk}
                onClearEvents={handleClearEvents}
                onSimulateSingle={handleSimulateSingle}
                isSimulating={isSimulating}
              />
            )}

            {activeTab === "ai" && (
              <AIAnalyst stats={stats} />
            )}
          </div>
        ) : null}
      </main>

      {/* Simple Clean Footer */}
      <footer className="bg-[#020617] border-t border-slate-900 py-8 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 space-y-1.5">
          <p className="font-display font-medium text-slate-400">Vortex Analytics — Bento Grid Interactive Blueprint</p>
          <p className="text-[10px] text-slate-600 font-mono">
            Isolated Sandbox Environment • Port 3000 • Fully Non-Volatile Memory Model
          </p>
        </div>
      </footer>
    </div>
  );
}
