import React from "react";
import { FunnelStage } from "../types";
import { ArrowRight, ShoppingBag, ArrowDown, HelpCircle, CheckCircle2 } from "lucide-react";

interface Props {
  funnelData: FunnelStage[];
  onTriggerFunnelHit: (path: string, type: string) => void;
}

export default function FunnelVisualizer({ funnelData, onTriggerFunnelHit }: Props) {
  // Let's design a visual funnel with steps
  const stepsConfig = [
    {
      label: "Home Page View",
      desc: "Simulates potential customers landing on home page",
      path: "/",
      type: "pageview",
      buttonText: "Trigger / view",
      color: "bg-indigo-500",
      textColor: "text-indigo-600",
      bgColor: "bg-indigo-50/50"
    },
    {
      label: "Visited Pricing",
      desc: "Inbound user expressing commercial intent",
      path: "/pricing",
      type: "signup",
      buttonText: "Trigger /pricing",
      color: "bg-amber-500",
      textColor: "text-amber-600",
      bgColor: "bg-amber-50/50"
    },
    {
      label: "Initiated Checkout",
      desc: "User clicks order button & opens payment form",
      path: "/checkout",
      type: "click",
      buttonText: "Trigger /checkout",
      color: "bg-sky-500",
      textColor: "text-sky-600",
      bgColor: "bg-sky-50/50"
    },
    {
      label: "Successful Purchase",
      desc: "User finishes order process & hits success page",
      path: "/success",
      type: "purchase",
      buttonText: "Trigger Buy",
      color: "bg-emerald-500",
      textColor: "text-emerald-600",
      bgColor: "bg-emerald-50/50"
    }
  ];

  return (
    <div className="bg-[#0f172a] rounded-3xl border border-slate-800 p-6 shadow-xl space-y-6 fade-in">
      <div>
        <h2 className="text-lg font-bold text-white font-display">Conversion Funnel Stages</h2>
        <p className="text-xs text-slate-400">Track and optimize the path from initial visitor arrival to successful checkout</p>
      </div>

      {/* Visual Funnel Stack (Horizontal / Vertical Responsive Layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {funnelData.map((stage, index) => {
          const config = stepsConfig[index];
          const isFirst = index === 0;
          const isLast = index === funnelData.length - 1;
          const nextStage = funnelData[index + 1];

          return (
            <div key={stage.stage} className="relative flex flex-col justify-between bg-slate-900/50 border border-slate-800/80 rounded-2xl p-5">
              
              {/* Header Info */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-indigo-400 font-display">STAGE 0{index + 1}</span>
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md font-mono font-medium border border-slate-700/50">
                    {config.path}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white">{config.label}</h4>
                <p className="text-[11px] text-slate-400 leading-normal">{config.desc}</p>
              </div>

              {/* Counts & Success Metrics */}
              <div className="my-6 space-y-2">
                <div>
                  <span className="text-3xl font-extrabold text-white font-display">{stage.count}</span>
                  <span className="text-xs text-slate-500 ml-1">users reached</span>
                </div>
                
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Step conversion:</span>
                    <span className="font-bold text-slate-200">{stage.rate}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Total funnel yield:</span>
                    <span className="font-bold text-indigo-400">{stage.overallRate}%</span>
                  </div>
                </div>
              </div>

              {/* Simulator trigger button */}
              <button
                onClick={() => onTriggerFunnelHit(config.path, config.type)}
                className="w-full py-2 px-3 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-100 border border-slate-700 hover:border-slate-650 hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-black/10"
              >
                <span>{config.buttonText}</span>
                <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
              </button>

              {/* Progress/Ratio Bar */}
              <div className="absolute bottom-0 left-0 right-0 h-1 rounded-b-2xl overflow-hidden bg-slate-800/50">
                <div 
                  className={`h-full ${config.color} transition-all duration-500`}
                  style={{ width: `${stage.overallRate}%` }}
                />
              </div>

              {/* Separator / Connection indicator for screens that are larger */}
              {!isLast && (
                <div className="hidden lg:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-10 bg-slate-900 border border-slate-800 rounded-full p-1 shadow-md text-slate-500">
                  <ArrowRight className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Guide/Help Panel */}
      <div className="bg-indigo-950/25 rounded-2xl p-5 border border-indigo-900/40 flex items-start gap-3">
        <HelpCircle className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h5 className="text-xs font-bold text-indigo-300 font-display">How is funnel conversion computed?</h5>
          <p className="text-xs text-indigo-200/80 leading-relaxed">
            The conversion rate measures the progressive drop-off of users who land on the <strong>Home Page (/)</strong>, then choose to view <strong>Pricing (/pricing)</strong>, begin the <strong>Checkout process (/checkout)</strong>, and complete a <strong>Purchase (/success)</strong>. Use the trigger buttons on each stage above or the Event Simulator page to pump live events and balance the funnel yield!
          </p>
        </div>
      </div>
    </div>
  );
}
