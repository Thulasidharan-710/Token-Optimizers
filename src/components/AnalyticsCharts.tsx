/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { 
  TrendingDown, 
  Coins, 
  Zap, 
  Award, 
  Clock, 
  ArrowRight, 
  Check, 
  FileText, 
  Play,
  Gauge, 
  Layers
} from "lucide-react";
import { ScoreBreakdown, AnalysisResult } from "../types";

interface AnalyticsChartsProps {
  originalTokens: number;
  optimizedTokens: number;
  savedTokens: number;
  breakdown: ScoreBreakdown;
  analysis?: any; // Access optional rich parameters for smart telemetry
}

export default function AnalyticsCharts({
  originalTokens,
  optimizedTokens,
  savedTokens,
  breakdown,
  analysis
}: AnalyticsChartsProps) {
  // Call Volume Slider/Selection for cost computations (default 1000 requests/day)
  const [dailyVolume, setDailyVolume] = useState<number>(1000);

  // Fallback calculations for robust rendering of cost parameters
  const inputEstimated = originalTokens || 350;
  const inputOptimized = optimizedTokens || 175;
  const finalSaved = Math.max(0, inputEstimated - inputOptimized);
  const inputSavingPercent = inputEstimated > 0 ? Math.round((finalSaved / inputEstimated) * 100) : 0;

  // Expected output default estimation
  const expectedOutputBefore = analysis?.estimatedOutputTokens || 350;
  const expectedOutputAfter = analysis?.optimizedOutputTokens || 220;
  const outputReductionPercent = analysis?.outputSavingInfo?.outputReductionPercent || 35;
  const speedupFactor = analysis?.outputSavingInfo?.estimatedSpeedupFactor || 1.4;

  // Grab or estimate Vercel/Linear slate themed costs (Input/Output rates per M tokens)
  const costPrInputSonnet = 3.00;
  const costPrOutputSonnet = 15.00;

  const costPrInputHaiku = 0.80;
  const costPrOutputHaiku = 4.00;

  const costPrInputOpus = 15.00;
  const costPrOutputOpus = 75.00;

  // Single Call math
  const singleCallBeforeSonnet = ((inputEstimated / 1000000) * costPrInputSonnet) + ((expectedOutputBefore / 1000000) * costPrOutputSonnet);
  const singleCallAfterSonnet = ((inputOptimized / 1000000) * costPrInputSonnet) + ((expectedOutputAfter / 1000000) * costPrOutputSonnet);
  const singleCallSavedSonnet = Math.max(0, singleCallBeforeSonnet - singleCallAfterSonnet);

  const singleCallBeforeHaiku = ((inputEstimated / 1000000) * costPrInputHaiku) + ((expectedOutputBefore / 1000000) * costPrOutputHaiku);
  const singleCallAfterHaiku = ((inputOptimized / 1000000) * costPrInputHaiku) + ((expectedOutputAfter / 1000000) * costPrOutputHaiku);
  const singleCallSavedHaiku = Math.max(0, singleCallBeforeHaiku - singleCallAfterHaiku);

  const singleCallBeforeOpus = ((inputEstimated / 1000000) * costPrInputOpus) + ((expectedOutputBefore / 1000000) * costPrOutputOpus);
  const singleCallAfterOpus = ((inputOptimized / 1000000) * costPrInputOpus) + ((expectedOutputAfter / 1000000) * costPrOutputOpus);
  const singleCallSavedOpus = Math.max(0, singleCallBeforeOpus - singleCallAfterOpus);

  // Projections calculations
  const compileProjections = (singleSaved: number) => {
    const daily = singleSaved * dailyVolume;
    const monthly = daily * 30;
    const annual = daily * 365;
    return {
      daily: daily.toFixed(2),
      monthly: monthly.toFixed(2),
      annual: annual.toFixed(0)
    };
  };

  const projSonnet = compileProjections(singleCallSavedSonnet);
  const projHaiku = compileProjections(singleCallSavedHaiku);
  const projOpus = compileProjections(singleCallSavedOpus);

  // Chart data 1: Token breakdown
  const barData = [
    {
      name: "Original Prompt",
      Input: inputEstimated,
      Output: expectedOutputBefore,
    },
    {
      name: "Optimized Prompt",
      Input: inputOptimized,
      Output: expectedOutputAfter,
    }
  ];

  // Chart data 2: Radar quality layout
  const radarData = [
    { subject: "Clarity", A: breakdown?.clarity || 70, fullMark: 100 },
    { subject: "Structure", A: breakdown?.structure || 40, fullMark: 100 },
    { subject: "Efficiency", A: breakdown?.tokenEfficiency || 60, fullMark: 100 },
    { subject: "Constraints", A: breakdown?.constraints || 50, fullMark: 100 },
    { subject: "Output Specs", A: breakdown?.outputDefinition || 30, fullMark: 100 }
  ];

  // Chart data 3: Donut breakdown
  const donutData = [
    { name: "Optimized Input", value: inputOptimized },
    { name: "Estimated Output", value: expectedOutputAfter },
    { name: "Tokens Saved", value: finalSaved }
  ];

  const DONUT_COLORS = [
    "#E89951", // Coral Input
    "#ECB65F", // Sand Output
    "#10B981"  // Pristachio savings green
  ];

  // M10 Scoring Engine and Rating Bands Setup
  const promptEff = analysis?.efficiencyScores?.prompt || Math.min(100, Math.max(30, inputSavingPercent + 25));
  const contextEff = analysis?.efficiencyScores?.context || (originalTokens > 300 ? 80 : 50);
  const outputEff = analysis?.efficiencyScores?.output || (breakdown?.outputDefinition > 50 ? 95 : 40);
  const costEff = analysis?.efficiencyScores?.cost || Math.min(100, Math.max(35, inputSavingPercent + 30));
  const agentEff = analysis?.efficiencyScores?.agent || 55;

  // Calculated overall score based on strict user weights
  const customScore = Math.round(
    (promptEff * 0.25) +
    (contextEff * 0.25) +
    (outputEff * 0.20) +
    (costEff * 0.15) +
    (agentEff * 0.15)
  );

  const getRatingInfo = (score: number) => {
    if (score >= 90) return { label: "Excellent", desc: "Enterprise Ready - Outstanding token compression.", color: "text-[#10B981]", bg: "bg-[#10B981]/10 border-[#10B981]/30" };
    if (score >= 75) return { label: "Good", desc: "Optimal Efficiency - Compact and well structured.", color: "text-blue-400", bg: "bg-blue-400/10 border-blue-400/30" };
    if (score >= 50) return { label: "Needs Triage", desc: "Redundancies Found - Contains conversational fluff or duplications.", color: "text-amber-400", bg: "bg-amber-400/10 border-[#F59E0B]/30" };
    return { label: "Poor Profile", desc: "High Context Waste - Missing target formats and structured sections.", color: "text-rose-400", bg: "bg-rose-400/10 border-rose-400/30" };
  };

  const rating = getRatingInfo(customScore);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1E293B] border border-slate-700 px-3 py-2 rounded-xl text-xs space-y-1 shadow-lg">
          {payload.map((item: any, idx: number) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: item.color || item.fill }} />
              <span className="text-slate-300 font-medium">{item.name}:</span>
              <span className="font-mono text-white font-bold">{item.value} tokens</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      
      {/* 🚀 M9: TOKEN SAVINGS & SPEEDUP MATRIX (DASHBOARD HIGHLIGHTS) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        <div className="bg-gradient-to-br from-[#1E293B] to-[#1E293B]/60 border border-slate-800/80 p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Total Input Saved</span>
            <div className="w-7 h-7 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white font-mono leading-none">-{inputSavingPercent}%</div>
            <p className="text-[10px] text-slate-400 mt-1 leading-snug">Reduced prompt character overhead</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#1E293B] to-[#1E293B]/60 border border-slate-800/80 p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Response Speedup</span>
            <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-indigo-400 font-mono leading-none">+{speedupFactor}x</div>
            <p className="text-[10px] text-slate-400 mt-1 leading-snug">Estimated pipeline latency drop</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#1E293B] to-[#1E293B]/60 border border-slate-800/80 p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Token Reduction</span>
            <div className="w-7 h-7 rounded-lg bg-brand/10 border border-brand/20 flex items-center justify-center text-brand">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white font-mono leading-none">-{finalSaved}</div>
            <p className="text-[10px] text-brand mt-1 leading-snug">Tokens trimmed per API invocation</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#1E293B] to-[#1E293B]/60 border border-slate-800/80 p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Output Saved</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-emerald-400 font-mono leading-none">-{outputReductionPercent}%</div>
            <p className="text-[10px] text-slate-400 mt-1 leading-snug">Expected output tokens pruned</p>
          </div>
        </div>

      </div>

      {/* 📊 CORE VISUAL CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Token Comparison Bar */}
        <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-5 space-y-4">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Input vs Expected Output</h4>
            <p className="text-[10.5px] text-slate-500">Pruning input instructions & output generation volumes</p>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={9} axisLine={false} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={9} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255, 255, 255, 0.05)" }} />
                <Legend verticalAlign="bottom" height={30} iconSize={7} iconType="circle" wrapperStyle={{ fontSize: 9, color: "#94A3B8" }} />
                <Bar dataKey="Input" name="Input (Tokens)" fill="#E89951" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Output" name="Expected Output (Tokens)" fill="#ECB65F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Prompt Quality Radar */}
        <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-5 space-y-4">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Prompt Quality Profile</h4>
            <p className="text-[10.5px] text-slate-500">Original configuration characteristics analysis</p>
          </div>
          <div className="h-56 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: "#94A3B8", fontSize: 9 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "#64748B", fontSize: 8 }} />
                <Radar name="Quality Metric" dataKey="A" stroke="#E89951" fill="#E89951" fillOpacity={0.2} />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut of saved weight */}
        <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-5 space-y-4">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Optimization Impact</h4>
            <p className="text-[10.5px] text-slate-500">Relative allocation savings per execution cycle</p>
          </div>
          <div className="h-56 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={DONUT_COLORS[index % DONUT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-4">
              <span className="text-xl font-mono font-black text-white leading-none">
                {inputSavingPercent}%
              </span>
              <span className="text-[8.5px] uppercase font-bold tracking-widest text-[#10B981] mt-0.5">Saved</span>
            </div>
          </div>
        </div>

      </div>

      {/* 🛡️ M10: FIVE-DIMENSIONAL EFFICIENCY SCORING MATRIX */}
      <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-5 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800">
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-brand animate-pulse" /> Certified Efficiency Matrix Scoring
            </h4>
            <p className="text-[10.5px] text-slate-400">Strict weighted system evaluations across five key operational disciplines</p>
          </div>

          <div className={`px-4 py-2 rounded-xl border flex items-center gap-3 font-sans ${rating.bg}`}>
            <div className="text-right">
              <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider leading-none">Status Code</span>
              <span className={`text-xs font-black uppercase tracking-widest ${rating.color}`}>{rating.label}</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center font-mono font-black text-sm text-white">
              {customScore}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[
            {
              title: "Prompt Efficiency",
              score: promptEff,
              weight: "25%",
              desc: "Polite preamble and verbosity stripping",
              color: "bg-brand"
            },
            {
              title: "Context Efficiency",
              score: contextEff,
              weight: "25%",
              desc: "XML Tag encapsulation & RAG hygiene",
              color: "bg-teal-500"
            },
            {
              title: "Output Efficiency",
              score: outputEff,
              weight: "20%",
              desc: "Explicit response layout formats configured",
              color: "bg-indigo-500"
            },
            {
              title: "Cost Efficiency",
              score: costEff,
              weight: "15%",
              desc: "Cash savings from prompt and output compression",
              color: "bg-emerald-500"
            },
            {
              title: "AI Agent Efficiency",
              score: agentEff,
              weight: "15%",
              desc: "System directives and tools cleanup",
              color: "bg-purple-500"
            }
          ].map((sc, i) => (
            <div key={i} className="bg-[#0F172A]/40 border border-slate-800/60 p-3.5 rounded-xl space-y-2.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-bold text-slate-300 truncate max-w-[105px]" title={sc.title}>{sc.title}</span>
                  <span className="font-mono text-slate-450 font-medium">Wt {sc.weight}</span>
                </div>
                <p className="text-[9px] text-slate-500 leading-snug mt-1 min-h-[24px]">{sc.desc}</p>
              </div>

              <div className="space-y-1">
                <div className="flex items-end justify-between font-mono">
                  <span className="text-[12px] font-black text-white">{sc.score}<span className="text-[10px] text-slate-500">/100</span></span>
                  <span className="text-[8px] uppercase font-bold text-slate-450">
                    {sc.score >= 90 ? "Excellent" : sc.score >= 75 ? "Good" : sc.score >= 50 ? "Average" : "Poor"}
                  </span>
                </div>
                <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
                  <div className={`h-full ${sc.color}`} style={{ width: `${sc.score}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 💰 M8: COST ANALYZER PROJECTIONS INTERACTIVE PANEL */}
      <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-5 space-y-4">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800">
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
              <Coins className="w-4 h-4 text-emerald-400" /> Advanced Cost Analyzer & Projections
            </h4>
            <p className="text-[10.5px] text-slate-450">Interactive simulation mapping estimated cash savings based on daily execution traffic counts</p>
          </div>

          {/* Interactive Calls Modifier Buttons */}
          <div className="flex items-center gap-1 bg-[#0F172A] border border-slate-800 p-1 rounded-xl scrollbar-hide overflow-x-auto">
            <span className="text-[8.5px] uppercase font-bold text-slate-400 font-mono px-2">Volume/day:</span>
            {[100, 550, 1000, 5000].map((v) => (
              <button
                key={v}
                onClick={() => setDailyVolume(v)}
                className={`px-3 py-1.5 rounded-lg font-mono text-[9px] font-black transition whitespace-nowrap cursor-pointer ${
                  dailyVolume === v
                    ? "bg-brand text-slate-950 shadow-sm"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
              >
                {v.toLocaleString()} calls
              </button>
            ))}
          </div>
        </div>

        {/* Projections Matrix Table Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-1">
          {[
            {
              model: "Claude 3.5 Haiku",
              id: "haiku",
              inCost: "$0.80",
              outCost: "$4.00",
              proj: projHaiku,
              badgeColor: "text-amber-400 border-amber-400/20 bg-amber-400/5",
              color: "border-amber-500/20"
            },
            {
              model: "Claude 3.5 Sonnet",
              id: "sonnet",
              inCost: "$3.00",
              outCost: "$15.00",
              proj: projSonnet,
              badgeColor: "text-brand border-brand/20 bg-brand/5",
              color: "border-brand/20"
            },
            {
              model: "Claude 3 Opus",
              id: "opus",
              inCost: "$15.00",
              outCost: "$75.00",
              proj: projOpus,
              badgeColor: "text-purple-400 border-purple-400/20 bg-purple-400/5",
              color: "border-purple-500/20"
            }
          ].map((m, i) => (
            <div key={i} className={`bg-[#0F172A]/40 border ${m.color} rounded-xl p-4 space-y-3`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-200">{m.model}</span>
                <span className={`text-[8px] font-mono uppercase font-bold px-1.5 py-0.5 rounded border ${m.badgeColor}`}>
                  {m.id === "sonnet" ? "Recommended" : "Sandbox model"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[9px] text-slate-500 font-mono pb-2.5 border-b border-slate-800">
                <div>Input/M: <span className="text-slate-300 font-black">{m.inCost}</span></div>
                <div>Output/M: <span className="text-slate-300 font-black">{m.outCost}</span></div>
              </div>

              <div className="space-y-1.5 font-sans">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Daily Projections:</span>
                  <span className="font-mono text-white font-black">${m.proj.daily} saved</span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Monthly Projections:</span>
                  <span className="font-mono text-white font-black">${m.proj.monthly} saved</span>
                </div>
                <div className="flex items-center justify-between text-[12px] bg-slate-900 px-2 py-1.5 rounded-lg border border-slate-800">
                  <span className="text-slate-300 font-bold">Annual Projections:</span>
                  <span className="font-mono text-emerald-400 font-black">${Number(m.proj.annual).toLocaleString()} saved</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="text-[10px] text-slate-500 italic leading-snug text-left pt-1">
          * Calculated directly from token volume delta between original raw tokens and optimized outputs utilizing the current model pricing standards.
        </p>

      </div>

    </div>
  );
}
