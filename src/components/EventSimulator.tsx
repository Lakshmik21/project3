import React, { useState } from "react";
import { AnalyticsEvent, EventType } from "../types";
import { 
  Play, RefreshCw, Trash2, ShieldAlert, CheckCircle2, 
  Sparkles, Monitor, MapPin, Compass, Globe
} from "lucide-react";

interface Props {
  events: AnalyticsEvent[];
  onSimulateBulk: (count: number) => void;
  onClearEvents: () => void;
  onSimulateSingle: (path: string, type: string, extra?: Record<string, string>) => void;
  isSimulating: boolean;
}

export default function EventSimulator({ 
  events, 
  onSimulateBulk, 
  onClearEvents, 
  onSimulateSingle,
  isSimulating
}: Props) {
  const [customPath, setCustomPath] = useState("/");
  const [customType, setCustomType] = useState<EventType>("pageview");
  const [customReferrer, setCustomReferrer] = useState("direct");
  const [customBrowser, setCustomBrowser] = useState("Chrome");
  const [customCountry, setCustomCountry] = useState("US");
  const [customValue, setCustomValue] = useState("");

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSimulateSingle(customPath, customType, {
      referrer: customReferrer,
      browser: customBrowser,
      country: customCountry,
      value: customValue
    });
    // Reset custom value if it was purchase
    setCustomValue("");
  };

  const getEventBadgeClass = (type: EventType) => {
    switch (type) {
      case 'purchase':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'signup':
        return 'bg-violet-500/10 text-violet-400 border-violet-500/20';
      case 'click':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default:
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
    }
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 fade-in">
      {/* Simulation Controls Column */}
      <div className="space-y-6 lg:col-span-1">
        {/* Bulk generators */}
        <div className="bg-[#0f172a] border border-slate-800 rounded-3xl p-5 shadow-lg space-y-4">
          <div>
            <h3 className="font-bold text-white font-display text-base">Bulk Simulation Engines</h3>
            <p className="text-xs text-slate-400">Pumps weighted web traffic events directly into the database server</p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => onSimulateBulk(10)}
              disabled={isSimulating}
              className="py-2.5 px-2 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 disabled:opacity-50 cursor-pointer text-center"
            >
              +10 Hits
            </button>
            <button
              onClick={() => onSimulateBulk(50)}
              disabled={isSimulating}
              className="py-2.5 px-2 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 disabled:opacity-50 cursor-pointer text-center"
            >
              +50 Hits
            </button>
            <button
              onClick={() => onSimulateBulk(100)}
              disabled={isSimulating}
              className="py-2.5 px-2 text-xs font-semibold rounded-xl bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 text-indigo-400 disabled:opacity-50 cursor-pointer text-center font-bold"
            >
              +100 Hits
            </button>
          </div>

          <div className="pt-2">
            <button
              onClick={onClearEvents}
              className="w-full py-2.5 px-4 text-xs font-semibold rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Analytics Database Logs</span>
            </button>
          </div>
        </div>

        {/* Custom Event Creator Form */}
        <div className="bg-[#0f172a] border border-slate-800 rounded-3xl p-5 shadow-lg space-y-4">
          <div>
            <h3 className="font-bold text-white font-display text-base">Custom Event Trigger</h3>
            <p className="text-xs text-slate-400">Trigger standard analytics events manually</p>
          </div>

          <form onSubmit={handleCustomSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Target Page Path</label>
              <select 
                value={customPath} 
                onChange={(e) => setCustomPath(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500"
              >
                <option value="/">/ (Home)</option>
                <option value="/docs">/docs (Documentation)</option>
                <option value="/pricing">/pricing (Pricing Plans)</option>
                <option value="/checkout">/checkout (Order Form)</option>
                <option value="/success">/success (Thank You Page)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Event Type</label>
              <select 
                value={customType} 
                onChange={(e) => setCustomType(e.target.value as EventType)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500"
              >
                <option value="pageview">PAGEVIEW (Standard visit)</option>
                <option value="click">CLICK (Interactive selector hit)</option>
                <option value="signup">SIGNUP (Registration complete)</option>
                <option value="purchase">PURCHASE (Order payment completed)</option>
              </select>
            </div>

            {customType === 'purchase' && (
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Purchase Value ($ USD)</label>
                <input 
                  type="number" 
                  value={customValue} 
                  onChange={(e) => setCustomValue(e.target.value)}
                  placeholder="e.g. 99"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500"
                  required
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Referrer</label>
                <select 
                  value={customReferrer} 
                  onChange={(e) => setCustomReferrer(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500"
                >
                  <option value="direct">direct</option>
                  <option value="google.com">google.com</option>
                  <option value="twitter.com">twitter.com</option>
                  <option value="linkedin.com">linkedin.com</option>
                  <option value="github.com">github.com</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Browser</label>
                <select 
                  value={customBrowser} 
                  onChange={(e) => setCustomBrowser(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500"
                >
                  <option value="Chrome">Chrome</option>
                  <option value="Safari">Safari</option>
                  <option value="Firefox">Firefox</option>
                  <option value="Edge">Edge</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-600/15 transition-all mt-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Broadcast Live Event</span>
            </button>
          </form>
        </div>
      </div>

      {/* Events Stream Column */}
      <div className="lg:col-span-2 bg-[#0f172a] border border-slate-800 rounded-3xl p-5 shadow-lg flex flex-col justify-between h-[520px]">
        <div className="space-y-1 pb-4 border-b border-slate-800">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white font-display text-base">Real-Time Event Feed</h3>
            <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-md font-mono border border-indigo-500/20">
              polling interval active
            </span>
          </div>
          <p className="text-xs text-slate-400 font-display">Scrollable view of the latest 50 events captured by the Express server</p>
        </div>

        {/* Stream List */}
        <div className="flex-1 overflow-y-auto py-4 space-y-2.5 pr-1 scrollbar-thin">
          {events.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-2">
              <ShieldAlert className="w-8 h-8 text-slate-600" />
              <p className="text-xs text-slate-400 font-medium font-display">No analytics logged in the database yet.</p>
              <p className="text-[10px] text-slate-500">Trigger some simulated traffic to watch them stream in real-time!</p>
            </div>
          ) : (
            [...events].reverse().map((event) => (
              <div 
                key={event.id} 
                className="bg-slate-900/40 border border-slate-800 rounded-2xl p-3 flex items-start justify-between gap-4 hover:border-slate-700 transition-colors"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${getEventBadgeClass(event.type)}`}>
                      {event.type.toUpperCase()}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-200 truncate">
                      {event.path}
                    </span>
                  </div>

                  {/* Browser, Location metadata */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 font-mono">
                    <span className="flex items-center gap-1">
                      <Globe className="w-3 h-3 text-slate-600" />
                      Referrer: {event.referrer}
                    </span>
                    <span className="flex items-center gap-1">
                      <Monitor className="w-3 h-3 text-slate-600" />
                      {event.browser}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-600" />
                      Origin: {event.country}
                    </span>
                    {event.value && (
                      <span className="text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 px-1.5 rounded font-sans text-[10px]">
                        Value: ${event.value} USD
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[11px] font-mono text-slate-500 font-medium">
                    {formatTime(event.timestamp)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <span>Displaying latest {events.length} logs</span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
            Server Live Connection Ok
          </span>
        </div>
      </div>
    </div>
  );
}
