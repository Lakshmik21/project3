import React from "react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie
} from "recharts";
import { 
  TrendingUp, Users, ArrowUpRight, ArrowDownRight, Globe, 
  DollarSign, Eye, Compass, Laptop, Award
} from "lucide-react";
import { DashboardStats, PathMetric, ReferrerMetric } from "../types";

interface Props {
  stats: DashboardStats;
  onSimulateSingle: (path: string, type: string) => void;
}

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#3b82f6", "#ec4899", "#8b5cf6"];

export default function DashboardOverview({ stats, onSimulateSingle }: Props) {
  const {
    totalPageViews,
    uniqueVisitors,
    bounceRate,
    conversionRate,
    totalRevenue,
    viewsByPath,
    viewsByReferrer,
    viewsByBrowser,
    viewsByCountry,
    salesTrend,
    realTimeActiveUsers
  } = stats;

  return (
    <div className="space-y-6 fade-in">
      {/* Real-time Indicator Bar */}
      <div className="bg-[#0f172a] rounded-3xl border border-slate-800 p-5 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          <div>
            <span className="text-sm font-semibold text-white">Live Active Traffic Engine</span>
            <span className="text-xs text-slate-400 block sm:inline sm:ml-2">Direct real-time channel processing</span>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-4 py-1.5 rounded-full text-xs font-semibold">
          <Users className="w-3.5 h-3.5" />
          <span>{realTimeActiveUsers} Active Terminals Online</span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Views */}
        <div className="bg-[#0f172a] rounded-3xl border border-slate-800 p-5 shadow-md flex flex-col justify-between hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-display">Page Views</span>
            <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
              <Eye className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-white font-display tracking-tight">{totalPageViews}</span>
            <div className="flex items-center gap-1 mt-1 text-xs text-emerald-400 font-medium">
              <ArrowUpRight className="w-3 h-3" />
              <span>+14.2% today</span>
            </div>
          </div>
        </div>

        {/* Unique Visitors */}
        <div className="bg-[#0f172a] rounded-3xl border border-slate-800 p-5 shadow-md flex flex-col justify-between hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-display">Unique Visitors</span>
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-white font-display tracking-tight">{uniqueVisitors}</span>
            <div className="flex items-center gap-1 mt-1 text-xs text-emerald-400 font-medium">
              <ArrowUpRight className="w-3 h-3" />
              <span>+8.4% today</span>
            </div>
          </div>
        </div>

        {/* Bounce Rate */}
        <div className="bg-[#0f172a] rounded-3xl border border-slate-800 p-5 shadow-md flex flex-col justify-between hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-display">Bounce Rate</span>
            <div className="p-2 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400">
              <Compass className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-white font-display tracking-tight">{bounceRate}%</span>
            <div className="flex items-center gap-1 mt-1 text-xs text-rose-400 font-medium">
              <ArrowDownRight className="w-3 h-3" />
              <span>-2.1% drop</span>
            </div>
          </div>
        </div>

        {/* Conversion Rate */}
        <div className="bg-[#0f172a] rounded-3xl border border-slate-800 p-5 shadow-md flex flex-col justify-between hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-display">Conversion Rate</span>
            <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-white font-display tracking-tight">{conversionRate}%</span>
            <div className="flex items-center gap-1 mt-1 text-xs text-emerald-400 font-medium">
              <ArrowUpRight className="w-3 h-3" />
              <span>+1.5% this week</span>
            </div>
          </div>
        </div>

        {/* Revenue */}
        <div className="bg-[#0f172a] rounded-3xl border border-slate-800 p-5 shadow-md flex flex-col justify-between hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-display">Total Revenue</span>
            <div className="p-2 bg-sky-500/10 border border-sky-500/20 rounded-xl text-sky-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-white font-display tracking-tight">${totalRevenue}</span>
            <div className="flex items-center gap-1 mt-1 text-xs text-emerald-400 font-medium">
              <ArrowUpRight className="w-3 h-3" />
              <span>+24.7% velocity</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area Chart: Revenue Trend */}
        <div className="bg-[#0f172a] rounded-3xl border border-slate-800 p-5 shadow-md lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-white font-display text-base">Sales & Revenue Velocity</h3>
              <p className="text-xs text-slate-400">Past 24 hours aggregated inside 3-hour blocks</p>
            </div>
            <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-lg">
              Live updates active
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="timeLabel" tickLine={false} axisLine={false} style={{ fontSize: '11px', fill: '#64748b' }} />
                <YAxis tickLine={false} axisLine={false} style={{ fontSize: '11px', fill: '#64748b' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#020617", borderRadius: "16px", border: "1px solid #1e293b", color: "#f8fafc" }}
                  labelStyle={{ fontWeight: "bold", color: "#ffffff" }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" name="Revenue ($)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Browser breakdown & Device info */}
        <div className="bg-[#0f172a] rounded-3xl border border-slate-800 p-5 shadow-md flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-white font-display text-base mb-1">User Platforms</h3>
            <p className="text-xs text-slate-400 mb-4">Active browser engines used by visitors</p>
          </div>
          <div className="h-44 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={viewsByBrowser}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="browser"
                >
                  {viewsByBrowser.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#020617", borderRadius: "12px", border: "1px solid #1e293b" }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xs text-slate-500">Total Samples</span>
              <span className="text-xl font-bold text-white">{uniqueVisitors}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
            {viewsByBrowser.map((b, index) => (
              <div key={b.browser} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                <span className="text-slate-300 font-medium truncate">{b.browser} ({b.count})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Distribution Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Pages List */}
        <div className="bg-[#0f172a] rounded-3xl border border-slate-800 p-5 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-white font-display text-base">Top Performing Paths</h3>
              <p className="text-xs text-slate-400">Ranked by page view count</p>
            </div>
            <span className="text-xs text-indigo-400 font-medium font-mono bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">Page URL metrics</span>
          </div>
          <div className="space-y-4">
            {viewsByPath.map((pathItem, index) => {
              const maxViews = viewsByPath[0]?.views || 1;
              const percent = Math.round((pathItem.views / maxViews) * 100);
              return (
                <div key={pathItem.path} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono bg-slate-900 text-slate-300 px-2.5 py-0.5 rounded border border-slate-800 text-[11px]">
                        {pathItem.path}
                      </span>
                      <button 
                        onClick={() => onSimulateSingle(pathItem.path, pathItem.path === '/success' ? 'purchase' : 'pageview')}
                        className="text-[10px] text-indigo-400 hover:text-indigo-300 hover:underline cursor-pointer font-semibold transition-colors"
                      >
                        + Trigger Hit
                      </button>
                    </div>
                    <span className="font-bold text-white">{pathItem.views} views</span>
                  </div>
                  <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800/50">
                    <div 
                      className="bg-indigo-500 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Traffic Channels */}
        <div className="bg-[#0f172a] rounded-3xl border border-slate-800 p-5 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-white font-display text-base">Acquisition Channels</h3>
              <p className="text-xs text-slate-400">Referrers of inbound users</p>
            </div>
            <span className="text-xs text-emerald-400 font-medium font-mono bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Domain match</span>
          </div>
          <div className="space-y-4">
            {viewsByReferrer.map((refItem, index) => {
              const maxViews = viewsByReferrer[0]?.views || 1;
              const percent = Math.round((refItem.views / maxViews) * 100);
              return (
                <div key={refItem.referrer} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-300 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-slate-500" />
                      {refItem.referrer}
                    </span>
                    <span className="font-bold text-white">{refItem.views} sessions</span>
                  </div>
                  <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800/50">
                    <div 
                      className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
