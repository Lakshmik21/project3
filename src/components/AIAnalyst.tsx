import React, { useState, useEffect } from "react";
import Markdown from "react-markdown";
import { 
  Sparkles, Bot, Loader2, Play, AlertCircle, 
  Lightbulb, ShieldCheck, Compass, BarChart4
} from "lucide-react";
import { DashboardStats } from "../types";

interface Props {
  stats: DashboardStats;
}

const INSIGHT_MODES = [
  {
    id: "general" as const,
    title: "KPI & Growth Roadmap",
    desc: "SWOT analysis, engagement audit, and a growth checklist",
    icon: BarChart4,
    color: "text-indigo-600 bg-indigo-50 border-indigo-100"
  },
  {
    id: "funnel" as const,
    title: "Funnel Bottlenecks",
    desc: "Inspect customer drop-offs and suggest order page UI enhancements",
    icon: Lightbulb,
    color: "text-amber-600 bg-amber-50 border-amber-100"
  },
  {
    id: "traffic" as const,
    title: "Acquisition Strategy",
    desc: "Evaluate referrers and brainstorm campaigns",
    icon: Compass,
    color: "text-emerald-600 bg-emerald-50 border-emerald-100"
  },
  {
    id: "anomalies" as const,
    title: "Anomaly Audit",
    desc: "Spot suspicious bounce indicators or traffic spikes",
    icon: ShieldCheck,
    color: "text-rose-600 bg-rose-50 border-rose-100"
  }
];

export default function AIAnalyst({ stats }: Props) {
  const [activeTab, setActiveTab] = useState<"general" | "funnel" | "traffic" | "anomalies">("general");
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [customQuery, setCustomQuery] = useState("");
  const [apiConfigured, setApiConfigured] = useState(true);

  // Suggested questions based on active dashboard
  const suggestions = [
    "What are my highest potential marketing referrers?",
    "How can I increase the step conversion from initiated checkout to purchase?",
    "Why is my bounce rate currently at the recorded rate? Offer 2 design ideas."
  ];

  const fetchAIInsight = async (mode: typeof activeTab, customPrompt?: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/ai/insight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ focusArea: mode, customPrompt })
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.configured === false) {
          setApiConfigured(false);
        }
        throw new Error(data.error || data.message || "Failed to generate AI insights.");
      }

      setInsight(data.insightMarkdown);
      setApiConfigured(true);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while communicating with Gemini.");
    } finally {
      setLoading(false);
    }
  };

  // Run initial insight on tab change if empty
  useEffect(() => {
    fetchAIInsight(activeTab);
  }, [activeTab]);

  return (
    <div className="space-y-6 fade-in">
      {/* Bot Header Card */}
      <div className="bg-slate-950 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden">
        {/* Abstract background decorative circles */}
        <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-indigo-500/10 blur-xl"></div>
        <div className="absolute -left-12 -bottom-12 w-48 h-48 rounded-full bg-violet-500/10 blur-xl"></div>

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6 z-10">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-indigo-500/15 border border-indigo-400/20 rounded-2xl text-indigo-400 shrink-0">
              <Bot className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold font-display tracking-tight text-white">AI Data Analyst Partner</h2>
                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full font-semibold border border-indigo-500/10">
                  Gemini 3.5 Flash Connected
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                Unlock deep, data-driven reasoning about visitor journeys. Gemini is bound directly to your in-memory Express analytics database and inspects funnel conversion leaks, traffic health, and growth channels instantly.
              </p>
            </div>
          </div>
          
          <button 
            onClick={() => fetchAIInsight(activeTab)}
            disabled={loading}
            className="md:shrink-0 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-indigo-800/40 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-all self-start md:self-auto"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>Regenerate Audit</span>
          </button>
        </div>
      </div>

      {/* Focus Modes Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {INSIGHT_MODES.map((mode) => {
          const IconComponent = mode.icon;
          const isActive = activeTab === mode.id;

          return (
            <button
              key={mode.id}
              onClick={() => {
                if (!loading) {
                  setActiveTab(mode.id);
                }
              }}
              className={`text-left p-4 rounded-3xl border transition-all cursor-pointer ${
                isActive 
                  ? "bg-[#0f172a] border-indigo-500 shadow-lg ring-2 ring-indigo-500/10" 
                  : "bg-[#0f172a]/60 border-slate-800 hover:border-slate-700 shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`p-2 rounded-xl border ${mode.color}`}>
                  <IconComponent className="w-4 h-4" />
                </div>
                {isActive && (
                  <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
                )}
              </div>
              <h4 className="font-bold text-xs text-white mt-3 font-display">{mode.title}</h4>
              <p className="text-[11px] text-slate-400 mt-1 leading-normal truncate">{mode.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Insight Output Container */}
      <div className="bg-[#0f172a] border border-slate-800 rounded-3xl p-6 shadow-xl min-h-[320px] flex flex-col justify-between">
        
        {/* Loading and States */}
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-12 space-y-4">
            <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
            <div className="text-center space-y-1">
              <p className="text-xs font-bold text-slate-200">Gemini is auditing live session logs...</p>
              <p className="text-[10px] text-slate-500">Inspecting traffic referrers, calculating ratios, and drafting action points</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center py-12 text-center max-w-md mx-auto space-y-4">
            <AlertCircle className="w-10 h-10 text-rose-500" />
            <div className="space-y-1.5">
              <h4 className="text-sm font-bold text-white">Analytics Insights Unavailable</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                {error}
              </p>
            </div>
            {!apiConfigured && (
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl text-[11px] text-slate-400 leading-normal">
                To connect Gemini, please click on the <strong>Settings</strong> button (represented as a gear icon) in the top-right toolbar of Google AI Studio, select <strong>Secrets</strong>, and add <strong>GEMINI_API_KEY</strong> with your API key.
              </div>
            )}
            <button
              onClick={() => fetchAIInsight(activeTab)}
              className="py-2 px-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-xs rounded-xl cursor-pointer transition-colors"
            >
              Retry Connection
            </button>
          </div>
        ) : (
          <div className="flex-1 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-display">Active Audit Report</span>
                <span className="text-[10px] bg-slate-900 border border-slate-800 text-slate-300 px-2 py-0.5 rounded-md font-mono font-medium">
                  Focus: {activeTab.toUpperCase()}
                </span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">
                Analyzed at {new Date().toLocaleTimeString()}
              </span>
            </div>

            {/* Structured Beautiful Markdown Render */}
            <div className="markdown-body prose max-w-none text-xs text-slate-300 leading-relaxed space-y-4 pt-1">
              <Markdown components={{
                h1: ({node, ...props}) => <h1 className="text-sm font-bold text-slate-100 font-display mt-5 mb-2 pb-1 border-b border-slate-800" {...props} />,
                h2: ({node, ...props}) => <h2 className="text-xs font-bold text-indigo-300 font-display mt-4 mb-1.5" {...props} />,
                h3: ({node, ...props}) => <h3 className="text-xs font-bold text-slate-200 mt-3 mb-1" {...props} />,
                p: ({node, ...props}) => <p className="mb-3 text-slate-300 leading-relaxed" {...props} />,
                ul: ({node, ...props}) => <ul className="list-disc pl-4 mb-3 space-y-1 text-slate-300" {...props} />,
                ol: ({node, ...props}) => <ol className="list-decimal pl-4 mb-3 space-y-1 text-slate-300" {...props} />,
                li: ({node, ...props}) => <li className="pl-0.5" {...props} />,
                code: ({node, ...props}) => <code className="bg-slate-950 border border-slate-850 rounded px-1.5 py-0.5 text-[10px] font-mono text-slate-300" {...props} />,
                blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-indigo-500/50 pl-3.5 italic text-slate-400 my-2" {...props} />,
                strong: ({node, ...props}) => <strong className="font-semibold text-white" {...props} />
              }}>
                {insight}
              </Markdown>
            </div>
          </div>
        )}

        {/* Suggestion Prompts */}
        <div className="mt-6 pt-4 border-t border-slate-800">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2 font-display">Ask Gemini for Recommendations</span>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                disabled={loading}
                onClick={() => {
                  setCustomQuery(suggestion);
                  fetchAIInsight(activeTab, suggestion);
                }}
                className="text-[10px] bg-slate-900 hover:bg-indigo-500/10 hover:text-indigo-400 border border-slate-800 hover:border-indigo-500/30 text-slate-400 py-1.5 px-3 rounded-full text-left transition-all cursor-pointer font-medium max-w-full truncate"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
