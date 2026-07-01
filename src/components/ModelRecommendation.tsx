/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  Cpu, 
  Check, 
  Coins, 
  Sparkles,
  Zap,
  Gauge,
  HelpCircle,
  TrendingDown,
  Activity,
  Award
} from "lucide-react";
import { ModelRecommendation as RecType } from "../types";

interface ModelRecommendationProps {
  recommendation: RecType;
  promptText?: string;
  charCount?: number;
  estimatedInputTokens?: number;
}

export default function ModelRecommendation({ 
  recommendation,
  promptText,
  charCount,
  estimatedInputTokens
}: ModelRecommendationProps) {
  if (!recommendation) return null;

  const isHaiku = recommendation.modelId === "haiku";
  const isSonnet = recommendation.modelId === "sonnet";
  const isOpus = recommendation.modelId === "opus";
  const isFable = recommendation.modelId === "fable";

  const complexity = recommendation.complexityScore !== undefined ? recommendation.complexityScore : (isFable ? 94 : isOpus ? 80 : isSonnet ? 55 : 25);
  const reasoningMetric = recommendation.reasoningScore !== undefined ? recommendation.reasoningScore : (isFable ? 98 : isOpus ? 95 : isSonnet ? 72 : 45);
  const context = recommendation.contextScore !== undefined ? recommendation.contextScore : (isFable ? 95 : isOpus ? 85 : isSonnet ? 60 : 40);
  const coding = recommendation.codingScore !== undefined ? recommendation.codingScore : (isFable ? 94 : isOpus ? 88 : isSonnet ? 85 : 55);
  const agent = recommendation.agentScore !== undefined ? recommendation.agentScore : (isFable ? 96 : isOpus ? 75 : isSonnet ? 65 : 30);
  const overall = recommendation.overallScore !== undefined ? recommendation.overallScore : (isFable ? 95 : isOpus ? 84 : isSonnet ? 67 : 39);

  const confidenceValue = recommendation.confidenceScore || (isFable ? 98 : isSonnet ? 95 : isHaiku ? 90 : 85);
  const providerName = recommendation.provider || "Anthropic";
  const speedLabel = recommendation.estimatedSpeed || (isFable ? "Ultra-Fast (90 tokens/sec)" : isHaiku ? "Lightning Fast" : isSonnet ? "Fast" : "Moderate");
  const costLabel = recommendation.estimatedCost || (isFable ? "$30.00/M" : isHaiku ? "$0.80/M" : isSonnet ? "$3.00/M" : "$15.00/M");
  const fallbackBullets = isFable ? [
    "Outstanding 100/100 scores in reasoning, security analysis, and multi-agent workflows.",
    "Vast 1,000,000 token context window ensures zero cognitive drift on lengthy references.",
    "Specifically architected for enterprise AI systems and autonomous agent pipelines."
  ] : isOpus ? [
    "Superior handling of complex systemic mathematical and financial structures.",
    "Detailed security reviews and multi-file code parsing bounds.",
    "Premium logical constraint checkers mitigating hallucination risks."
  ] : isSonnet ? [
    "High-performance coding assistant matching professional standards.",
    "Excellent markdown parsing, formatting, and XML outline construction.",
    "Optimized speed of execution minimizing API timeout boundaries."
  ] : [
    "Extremely cheap transaction footprint with lightning response rates.",
    "High-density translation mechanics keeping key semantic tones intact.",
    "Perfect for lightweight guest query caching and repetitive tasks."
  ];

  const bulletsToUse = recommendation.reasonBullets || fallbackBullets;
  const alternativesToUse = recommendation.alternatives || (isFable ? ["Claude 3 Opus", "GPT Reasoning", "Gemini Ultra"] : ["Claude 3.5 Sonnet", "GPT Fast", "Gemini Flash"]);

  const charLength = charCount !== undefined ? charCount : (promptText?.length || 0);
  const isHighLetterCount = charLength > 1500;
  const promptLower = promptText?.toLowerCase() || "";
  const isContextPrompt = promptLower.includes("context") || 
                          promptLower.includes("rag") ||
                          promptLower.includes("database") ||
                          promptLower.includes("retrieve") ||
                          promptLower.includes("system") ||
                          promptLower.includes("rules");

  return (
    <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-6 space-y-6">
      
      {/* Visual Title Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-brand" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Model Recommendation Engine</h3>
          </div>
          <p className="text-[11px] text-[#94A3B8]">Deep diagnostic analyzer matching prompt complexity to optimal model constraints</p>
        </div>
        
        <span className="text-[9px] font-mono font-bold uppercase text-brand bg-brand/10 border border-brand/15 px-2 py-0.5 rounded-full">
          Live Matrix Active
        </span>
      </div>

      {/* Recommended Model Main Card */}
      <div className="bg-[#0F172A]/80 border border-[#334155]/60 rounded-2xl p-5 md:p-6 space-y-5 relative overflow-hidden group hover:border-brand/40 transition duration-300">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand/5 rounded-full blur-3xl group-hover:bg-brand/10 transition duration-300 pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/60">
          <div className="space-y-1">
            <span className="text-[9.5px] uppercase font-black text-brand tracking-widest bg-brand/10 px-2.5 py-0.5 rounded-md">
              Recommended Model
            </span>
            <h4 className="text-2xl font-black text-white tracking-tight flex items-center gap-2 pt-1">
              {recommendation.modelName}
              {isFable && <Award className="w-5 h-5 text-brand animate-pulse" />}
            </h4>
            <p className="text-xs text-slate-400 font-mono">
              Provider: <span className="text-white font-bold">{providerName}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800/85 rounded-xl px-4 py-2 self-start sm:self-center">
            <span className="text-[10px] font-mono text-slate-400">Confidence Score:</span>
            <span className="text-sm font-black font-mono text-emerald-400">{confidenceValue}%</span>
          </div>
        </div>

        {/* Dynamic Details: Reason, Cost, Speed */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
          <div className="bg-slate-900/60 border border-slate-800/80 p-3 rounded-xl space-y-1">
            <span className="text-[8.5px] font-mono uppercase font-black tracking-wider text-slate-500 block">ESTIMATED COST</span>
            <span className="text-xs font-mono font-bold text-slate-200">{costLabel}</span>
          </div>
          <div className="bg-slate-900/60 border border-slate-800/80 p-3 rounded-xl space-y-1">
            <span className="text-[8.5px] font-mono uppercase font-black tracking-wider text-slate-500 block">ESTIMATED SPEED</span>
            <span className="text-xs font-mono font-bold text-slate-200">{speedLabel}</span>
          </div>
          <div className="bg-slate-900/60 border border-slate-800/80 p-3 rounded-xl space-y-1">
            <span className="text-[8.5px] font-mono uppercase font-black tracking-wider text-slate-500 block">ESTIMATED SAVINGS</span>
            <span className="text-xs font-mono font-extrabold text-emerald-400">${recommendation.estimatedSavings.toFixed(4)} <span className="text-[9px] text-[#929aab] font-normal">/ run</span></span>
          </div>
        </div>

        {/* Cognitive Suitability Rubric Evaluation Grid */}
        <div id="cognitive-suitability-rubric" className="pt-4 border-t border-slate-800/60 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-black tracking-widest text-[#94A3B8] font-mono block">Cognitive Suitability Rubric Analysis</span>
            <span className="text-[9px] bg-brand/10 text-brand px-2 py-0.5 rounded-full font-mono font-bold">Dynamic Scoring Applied</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 bg-slate-900/40 p-3.5 border border-slate-800/60 rounded-xl">
            {[
              { id: "metric-complexity", label: "Complexity Score", value: complexity, color: "bg-amber-500", text: "text-amber-400" },
              { id: "metric-reasoning", label: "Reasoning Score", value: reasoningMetric, color: "bg-indigo-505 bg-indigo-500", text: "text-indigo-400" },
              { id: "metric-context", label: "Context Score", value: context, color: "bg-sky-500", text: "text-sky-400" },
              { id: "metric-coding", label: "Coding Score", value: coding, color: "bg-emerald-500", text: "text-emerald-400" },
              { id: "metric-agent", label: "Agent Score", value: agent, color: "bg-cyan-500", text: "text-cyan-400" },
              { id: "metric-overall", label: "Overall Score", value: overall, color: "bg-brand", text: "text-brand" }
            ].map((metric) => (
              <div key={metric.id} id={metric.id} className="space-y-1">
                <div className="flex justify-between items-center text-[11px] font-mono">
                  <span className="text-slate-305 text-slate-300 font-bold">{metric.label}</span>
                  <span className={`font-black ${metric.text}`}>{metric.value}/100</span>
                </div>
                <div className="h-1.5 w-full bg-slate-950/80 rounded-full overflow-hidden">
                  <div className={`h-full ${metric.color} rounded-full`} style={{ width: `${metric.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cognitive Reason Bullets */}
        <div className="space-y-3 pt-3">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-black tracking-widest text-[#94A3B8] font-mono block">Optimization Diagnostics:</span>
            <p className="text-xs text-slate-300 leading-relaxed italic">
              "{recommendation.reasoning}"
            </p>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] text-slate-400 bg-slate-900/40 p-3 rounded-xl border border-slate-800/50">
            {bulletsToUse.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Alternative Suggestions */}
        <div className="pt-2 border-t border-slate-800/60 flex flex-col sm:flex-row sm:items-center gap-2.5 text-xs">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Alternative Options:</span>
          <div className="flex flex-wrap gap-2">
            {alternativesToUse.map((alt, idx) => (
              <span key={idx} className="bg-slate-900 border border-slate-800/85 text-[10px] font-mono font-bold text-slate-300 px-2 py-0.5 rounded-md hover:border-brand/40 cursor-pointer transition">
                {idx + 1}. {alt}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Dynamic High-Volume Prompt Efficiency Advisor */}
      <div className="bg-[#0F172A]/80 border border-slate-800 p-4.5 rounded-2xl space-y-3.5 shadow-inner">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-[10px] uppercase font-mono font-black text-emerald-400 tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
            High-Volume & Context Advisor Note
          </span>
          <span className="text-[9.5px] font-mono text-slate-400 font-semibold uppercase flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            {isHighLetterCount || isContextPrompt ? "🔥 Active Optimizations Found" : "✓ Standards Fully Aligned"}
          </span>
        </div>
        
        <p className="text-[11.5px] text-[#94A3B8] leading-relaxed">
          The compilation engines feature custom pruning pipelines specifically for <strong className="text-white hover:underline cursor-pointer">high letter count</strong> text blocks (long letters, essays, documents) and complex <strong className="text-white hover:underline cursor-pointer">context prompts</strong>. 
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
          <div className="bg-[#1E293B]/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
            <span className="font-bold text-white flex items-center gap-1 font-mono text-[10px] text-[#A5CF83] uppercase">
              📝 Letter & Text Count Efficiency
            </span>
            <p className="text-[10.5px] text-slate-400 leading-relaxed font-mono">
              Consolidates verbosity, active voice, and redundant paragraph layouts to cut down letter/document byte-weight with zero impact on vocabulary flow.
            </p>
          </div>

          <div className="bg-[#1E293B]/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
            <span className="font-bold text-white flex items-center gap-1 font-mono text-[10px] text-brand uppercase">
              🧠 Context Prompt Compression
            </span>
            <p className="text-[10.5px] text-slate-400 leading-relaxed font-mono">
              Filters duplicate legal clauses, database fields, and secondary transitions, keeping only dense fact matrices for higher retrieval accuracy.
            </p>
          </div>
        </div>

        <p className="text-[10px] text-slate-400 font-mono mt-1 pt-1 border-t border-slate-800">
          * <strong>Cost-First Policy Applied</strong>: Evaluates routing through Claude Family models. Cheaper models are always prioritized unless high reasoning (Tiers 3-5) is strictly demanded.
        </p>
      </div>

      {/* Expanded Strategic Routing & Student Guideline Matrix */}
      <div className="border-t border-slate-800/80 pt-5 space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-350 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-brand" />
          Anthropic Claude Model Family Guide
        </h4>

        {/* Comparison Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800/80 bg-[#0F172A]/35">
          <table className="w-full text-left text-[11px] border-collapse">
            <thead>
              <tr className="bg-[#0F172A]/80 border-b border-slate-800 text-slate-400 uppercase font-mono text-[9px] tracking-wider">
                <th className="p-2.5">Model Family</th>
                <th className="p-2.5">Speed Rating</th>
                <th className="p-2.5">Intelligence</th>
                <th className="p-2.5">Optimal Application Bounds</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              <tr className={isHaiku ? "bg-[#A5CF83]/5" : "hover:bg-slate-800/10"}>
                <td className="p-2.5 font-bold text-white flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#A5CF83]" />
                  Claude Haiku
                </td>
                <td className="p-2.5 text-[#A5CF83] font-mono font-medium">Fastest ⚡</td>
                <td className="p-2.5">Good Balance</td>
                <td className="p-2.5 text-slate-400">Quick queries, summary pipelines, high-density translations, data extraction logs.</td>
              </tr>
              <tr className={isSonnet ? "bg-brand/5" : "hover:bg-slate-800/10"}>
                <td className="p-2.5 font-bold text-white flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand" />
                  Claude Sonnet
                </td>
                <td className="p-2.5 text-brand font-mono font-medium">Fast 🚀</td>
                <td className="p-2.5">High Performance</td>
                <td className="p-2.5 text-slate-400">Daily routine files, rich code architecture, essay drafts, comprehensive research studies.</td>
              </tr>
              <tr className={isOpus ? "bg-[#ECB65F]/5" : "hover:bg-slate-800/10"}>
                <td className="p-2.5 font-bold text-white flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#ECB65F]" />
                  Claude Opus
                </td>
                <td className="p-2.5 text-[#ECB65F] font-mono font-medium">Moderate 🧠</td>
                <td className="p-2.5 text-[#ECB65F]">Highest Logic</td>
                <td className="p-2.5 text-slate-400">Complex systems reasoning, multi-file source tracing, massive strategic datasets.</td>
              </tr>
              <tr className={isFable ? "bg-brand/5" : "hover:bg-slate-800/10"}>
                <td className="p-2.5 font-bold text-white flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand" />
                  Claude Fable 5
                </td>
                <td className="p-2.5 text-brand font-mono font-medium">Ultra-Fast 🌐</td>
                <td className="p-2.5 text-brand font-bold">Flagship Cognition (86-100)</td>
                <td className="p-2.5 text-slate-400">Triggered for complexity score between 86-100, autonomous agent loops, or explicit multi-agent framework patterns.</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Specialized Guidelines for Cybersecurity, Resumes & SaaS Development */}
        <div className="bg-[#0F172A]/60 border border-slate-800 rounded-xl p-4.5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono font-black text-brand tracking-widest leading-none block">
              🎓 Specialized Student & Developer Guidance
            </span>
            <span className="text-[9px] text-[#A5CF83] font-mono bg-[#A5CF83]/10 px-2 py-0.5 rounded-full">
              Recommended Playbook
            </span>
          </div>
          
          <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
            For academic tasks, cyber defense exercises, technical resume building, SaaS development, and professional internships, assign models selectively to optimize efficiency, daily usage quotas, and quality:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-1.5 text-[11px]">
            {/* Haiku Card */}
            <div className="bg-slate-900/60 border border-slate-800 p-3 rounded-lg space-y-1.5 hover:border-brand/25 transition">
              <span className="font-bold text-white flex items-center gap-1 font-mono text-[10px]">
                ⚡ use haiku for
              </span>
              <ul className="space-y-1 text-slate-450 list-disc list-inside">
                <li>Simple definitions</li>
                <li>Quick notes</li>
                <li>Vocabulary checks</li>
                <li>Brief email edits</li>
              </ul>
            </div>

            {/* Sonnet Card */}
            <div className="bg-slate-900/60 border border-slate-800 p-3 rounded-lg space-y-1.5 hover:border-brand/25 transition">
              <span className="font-bold text-white flex items-center gap-1 font-mono text-[10px] text-brand">
                🚀 use sonnet for
              </span>
              <ul className="space-y-1 text-slate-450 list-disc list-inside">
                <li>Resume drafts</li>
                <li>Internship research</li>
                <li>Standard React UI</li>
                <li>Standard debugging</li>
              </ul>
            </div>

            {/* Opus Card */}
            <div className="bg-slate-900/60 border border-slate-800 p-3 rounded-lg space-y-1.5 hover:border-brand/25 transition">
              <span className="font-bold text-white flex items-center gap-1 font-mono text-[10px] text-[#ECB65F]">
                🧠 use opus for
              </span>
              <ul className="space-y-1 text-slate-450 list-disc list-inside">
                <li>Threat modeling</li>
                <li>Complex code files</li>
                <li>Strategic reviews</li>
                <li>Math and research</li>
              </ul>
            </div>

            {/* Fable Card */}
            <div className="bg-slate-900/60 border border-slate-800 p-3 rounded-lg space-y-1.5 hover:border-brand/25 transition">
              <span className="font-bold text-white flex items-center gap-1 font-mono text-[10px] text-brand animate-pulse">
                🌐 use Fable 5 for
              </span>
              <ul className="space-y-1 text-slate-450 list-disc list-inside">
                <li>Enterprise AI loops</li>
                <li>Multi-agent swarms</li>
                <li>Large contexts</li>
                <li>High-end reasoning</li>
              </ul>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
