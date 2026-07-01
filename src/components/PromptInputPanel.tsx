/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from "react";
import { 
  Clipboard, 
  Trash2, 
  RotateCcw,
  Zap, 
  FileText, 
  Binary, 
  Sparkles,
  Cpu,
  Layers,
  Check,
  ArrowRight,
  Database,
  MessageSquare,
  Wrench
} from "lucide-react";
import { estimateClaudeTokens } from "../utils/analyzer";

interface PromptInputPanelProps {
  promptText: string;
  onTextChange: (text: string) => void;
  onAnalyze: () => void;
  onClear: () => void;
  onForget?: () => void;
  engineMode: "optimize" | "reconstruct" | "chat" | "agent";
  onEngineModeChange: (mode: "optimize" | "reconstruct" | "chat" | "agent") => void;
  activePlan: string;
  dailyUsageCount: number;
  maxUsageCount: number;
  onUpgradePlan: () => void;
}

const PRESET_COLLECTION = {
  optimize: [
    {
      title: "Verbose Sorting Method",
      desc: "Redundant javascript task with typos",
      text: "Can you please write a quick javascript code function for me? First, I would like you to make sure to do it carefully. I need you to build an algorithim that sorts numbers in teh custom array. Let me give you some context: I am building a dashboard app and in that dashboard app I need to sort numbers from highest to lowest. Please dont overcomplicate. It would be amazing if you could return a simple list."
    },
    {
      title: "Customer Support Boilerplate",
      desc: "Highly verbose with spelling mistakes",
      text: "Hi there! I am hoping that you could find the time to kindly write a response to this angry user feedback so we recieve it soon. They complain about our checkout taking more than 5 minutes. Please make sure to seperate the main reasons. I need you to ensure that the tone is extremely apologetic. Can you check my grammer as well?"
    }
  ],
  reconstruct: [
    {
      title: "Messy Human Essay Prompt",
      desc: "Brief unstructured request for article summarize",
      text: "I want you to summarize this article for me perfectly. Please make it short. Ensure that you capture all constraints. The article contains stats about claud models. Hauki is super powerful, soneta is fast, Opus is expensive. Make sure to list the prices. Price of soneta is $3 input, $15 output. I need this fast. Can you do this?"
    }
  ],
  chat: [
    {
      title: "Verbose 50-Message Dialogue Log",
      desc: "Messy chat transcript to turn into structured memory",
      text: "User: Hi there! I am building a new cybersecurity learning SaaS.\nAssistant: Hello! I can help you with that. Tell me more about your requirements.\nUser: Well, basically we want to build it with a modern React frontend and TypeScript. We decided to use Firebase as our database because it allows rapid prototyping.\nAssistant: Great, Firestore is perfect. Do you have a budget or target cloud plan?\nUser: Yes, let's select the Free Plan to start. We want to avoid monthly budget slips.\nAssistant: Understood. Let's verify constraints like message sizes.\nUser: Make sure you do not output long rambling prose. Skip helpful intro summaries. Respond briefly. Max word cap is 150 words per output.\nAssistant: Noted. Standard criteria is set."
    }
  ],
  agent: [
    {
      title: "Redundant System Instructions & Tools",
      desc: "Tool overlaps & repetitive system instructions to streamline",
      text: "# REGULATORY SYSTEM DIRECTIVES\n1. Be as concise as possible.\n2. Keep answers short.\n3. Avoid lengthy answers at all costs.\n4. You must never make excuses or apologize.\n5. Do not write conversational preambles.\n6. You must follow the instructions carefully.\n\n# REGISTERED ENGINE TOOLS\nTool_1 (Fetch Data): Pulls data from database. Use this to read files.\nTool_2 (Query DB): Executes SQL queries on relational database. Use this to read files.\nTool_3 (Telemetry): Captures system metric outputs. Helpful for analytics."
    }
  ]
};

export default function PromptInputPanel({
  promptText,
  onTextChange,
  onAnalyze,
  onClear,
  onForget,
  engineMode,
  onEngineModeChange,
  activePlan,
  dailyUsageCount,
  maxUsageCount,
  onUpgradePlan
}: PromptInputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const safePromptText = promptText || "";
  const wordCount = safePromptText.trim().split(/\s+/).filter(Boolean).length;
  const charCount = safePromptText.length;
  const tokenCount = estimateClaudeTokens(safePromptText);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onTextChange(text);
      }
    } catch (err) {
      alert("Please paste manually using Ctrl+V or Cmd+V.");
    }
  };

  const activePresets = PRESET_COLLECTION[engineMode] || PRESET_COLLECTION.optimize;

  // Render placeholder dynamically based on mode
  const getPlaceholder = () => {
    switch (engineMode) {
      case "chat":
        return "Paste dialogue conversations, chat sessions, or transcripts to synthesize a structured profile containing preferences, decisions, and constraints...";
      case "agent":
        return "Paste system prompts, instructions, role mandates, or tool schemas to deduplicate guidelines, combine negative constraints, and streamline tool details...";
      case "reconstruct":
        return "Paste a quick, incomplete, messy prompt with typos and polite fluff to reconstruct into professional ROLE, OBJECTIVE, required CONTEXT, and rigid CONSTRAINTS...";
      default:
        return "Paste, drop, or type your raw LLM prompt to identify polite preambles, prune filler words, remove duplications, and generate high-density, concise directives...";
    }
  };

  return (
    <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-5 space-y-5 flex flex-col justify-between h-full">
      
      {/* Header and Controls */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-brand animate-pulse" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Prompt Input Console</h3>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handlePaste}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 hover:border-brand/60 text-xs text-slate-300 font-medium hover:text-white transition flex items-center gap-1.5 cursor-pointer"
              title="Paste clipboard text"
            >
              <Clipboard className="w-3.5 h-3.5" />
              <span>Paste</span>
            </button>
            
            <button
              onClick={onClear}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800/50 border border-transparent hover:bg-rose-950/20 hover:border-rose-800 hover:text-rose-300 text-xs text-slate-400 font-medium transition flex items-center gap-1.5 cursor-pointer"
              title="Clear current text"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>

            {onForget && (
              <button
                onClick={onForget}
                id="console-forget-btn"
                className="px-2.5 py-1.5 rounded-lg bg-slate-800/50 border border-transparent hover:bg-red-950/25 hover:border-red-800 hover:text-rose-300 text-xs text-slate-400 font-medium transition flex items-center gap-1.5 cursor-pointer"
                title="Forget all session data and history"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Forget</span>
              </button>
            )}
          </div>
        </div>

        {/* Advanced Multi-Mode Core Router Selector */}
        <div className="space-y-2 bg-[#0F172A]/45 border border-slate-800/80 p-3 rounded-xl">
          <label className="text-[9.5px] uppercase font-bold tracking-wider text-[#94A3B8] font-mono flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-brand" /> M1-M10 Core Optimization Core Engine
          </label>
          
          <div className="flex flex-col gap-1.5 bg-[#0F172A] border border-slate-800 p-1.5 rounded-xl">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onEngineModeChange("optimize");
                }}
                className={`py-2 px-1.5 rounded-lg text-[11px] font-black text-center transition cursor-pointer flex items-center justify-center gap-1 ${
                  engineMode === "optimize" 
                    ? "bg-brand text-slate-950 shadow-md shadow-brand/10 font-extrabold" 
                    : "text-slate-400 hover:text-white hover:bg-slate-800/40"
                }`}
              >
                <Zap className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">Prompt Compressor</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onEngineModeChange("reconstruct");
                }}
                className={`py-2 px-1.5 rounded-lg text-[11px] font-black text-center transition cursor-pointer flex items-center justify-center gap-1 ${
                  engineMode === "reconstruct" 
                    ? "bg-brand text-slate-950 shadow-md shadow-brand/10 font-extrabold" 
                    : "text-slate-400 hover:text-white hover:bg-slate-800/40"
                }`}
              >
                <Layers className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">Human Reconstruct</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1 bg-[#0F172A]/80 border border-slate-800/40 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  onEngineModeChange("chat");
                }}
                className={`py-1.5 text-[9.5px] font-bold text-center rounded-md transition cursor-pointer flex items-center justify-center gap-1 ${
                  engineMode === "chat" 
                    ? "bg-slate-700 text-white font-extrabold" 
                    : "text-slate-400 hover:text-white hover:bg-slate-800/30"
                }`}
                title="Convert entire log directories or chat history logs into a structured user profile memory block"
              >
                <MessageSquare className="w-3 h-3 flex-shrink-0 text-cyan-450" />
                <span className="truncate">Chat Memory</span>
              </button>
              
              <button
                type="button"
                onClick={() => {
                  onEngineModeChange("agent");
                }}
                className={`py-1.5 text-[9.5px] font-bold text-center rounded-md transition cursor-pointer flex items-center justify-center gap-1 ${
                  engineMode === "agent" 
                    ? "bg-slate-700 text-white font-extrabold" 
                    : "text-slate-400 hover:text-white hover:bg-slate-800/30"
                }`}
                title="Compress AI Agent system guidelines, negative rules, and clean utility tools metadata"
              >
                <Wrench className="w-3 h-3 flex-shrink-0 text-emerald-500" />
                <span className="truncate">Agent System</span>
              </button>
            </div>
          </div>

          <p className="text-[10px] text-[#64748B] italic leading-relaxed pt-0.5 min-h-[30px]">
            {engineMode === "optimize" && "M3/M7: Prunes polite fillers and verbose adjectives using Rule 4."}
            {engineMode === "reconstruct" && "M1: Reconstructs messy or short queries into highly structured role models."}
            {engineMode === "chat" && "M5: Converts lengthy user dialogue sessions into cohesive Structured Preferences."}
            {engineMode === "agent" && "M6: Optimizes system instruction guidelines and deduplicates tool attributes."}
          </p>
        </div>

        {/* Text Area */}
        <div className="relative">
          <textarea
            id="prompt-input-textarea"
            value={safePromptText}
            onChange={(e) => onTextChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.ctrlKey && e.key === "Enter") {
                e.preventDefault();
                if (safePromptText.trim().length > 0) {
                  onAnalyze();
                }
              }
            }}
            placeholder={getPlaceholder()}
            className="w-full h-[270px] bg-[#0F172A]/70 text-slate-100 placeholder-slate-500 rounded-xl p-4 border border-[#334155] focus:border-brand focus:ring-1 focus:ring-brand/30 outline-none text-sm font-mono leading-relaxed resize-none transition-all duration-200"
          />

          {safePromptText.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-6 text-center">
              <p className="text-xs text-slate-500 leading-relaxed font-sans">
                Type text, or select one of the high-density specialized preset templates below to test this active module instantly.
              </p>
            </div>
          )}
        </div>

        {/* Quick Action Prompt Modifiers Pills */}
        {engineMode === "optimize" && (
          <div className="space-y-1.5 animate-fade-in" id="quick-modifiers-container">
            <span className="text-[10px] uppercase font-mono font-bold text-slate-450 tracking-wider flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-brand" /> Interactive Modifiers (UX Boosters)
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-[85px] overflow-y-auto pr-0.5">
              {[
                {
                  label: "👤 Inject Role",
                  text: "Act as a specialized Subject Matter Expert and Senior Consultant in this domain. ",
                  title: "Prepend professional role setup"
                },
                {
                  label: "📦 Use XML Structure",
                  text: "\nStructure your output into strict XML envelopes, separating context, instructions, and response variables cleanly.",
                  title: "Append XML envelope criteria"
                },
                {
                  label: "⚡ Strip Chat/Preamble",
                  text: "\nBe extremely concise. Skip conversational preambles, introductory apologies, and helpful concluding summaries.",
                  title: "Enforce direct instruction following"
                },
                {
                  label: "🗂️ Request JSON Output",
                  text: "\nOutput results strictly inside a single valid, minified, standard-conforming JSON object block.",
                  title: "Request structured JSON data structure"
                },
                {
                  label: "💭 Chain of Thought",
                  text: "\nWork out the resolution step-by-step inside a <thinking> element before delivering the final answer.",
                  title: "Force logical reasoning trace"
                }
              ].map((mod, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => {
                    if (mod.text.startsWith("\n")) {
                      onTextChange(promptText + mod.text);
                    } else {
                      onTextChange(mod.text + promptText);
                    }
                  }}
                  className="px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-brand/20 border border-slate-700/60 hover:border-brand/35 text-[10.5px] font-medium text-slate-300 hover:text-white transition duration-150 cursor-pointer flex items-center gap-1 active:scale-95"
                  title={mod.title}
                >
                  {mod.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Real-time counters */}
        <div className="grid grid-cols-3 gap-3 bg-[#0F172A]/50 border border-[#334155]/60 rounded-xl p-3 text-center">
          <div className="space-y-0.5">
            <span className="text-[9.5px] uppercase font-bold text-[#94A3B8] tracking-wider block">Characters</span>
            <div className="font-mono text-xs font-black text-white">{charCount}</div>
          </div>

          <div className="space-y-0.5 border-x border-[#334155]/60 px-2">
            <span className="text-[9.5px] uppercase font-bold text-[#94A3B8] tracking-wider block">Words</span>
            <div className="font-mono text-xs font-black text-white">{wordCount}</div>
          </div>

          <div className="space-y-0.5">
            <span className="text-[9.5px] uppercase font-bold text-[#94A3B8] tracking-wider block">Est. Tokens</span>
            <div className="font-mono text-xs font-black text-brand">{tokenCount}</div>
          </div>
        </div>
      </div>

      {/* Preset Pickers */}
      <div className="space-y-4 pt-4 border-t border-slate-800">
        <div className="space-y-1">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Sandbox Demos ({engineMode})</h4>
          <p className="text-[10px] text-slate-500">Select a raw configuration to test this algorithm:</p>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {activePresets.map((p, idx) => (
            <button
              key={idx}
              onClick={() => onTextChange(p.text)}
              className="w-full text-left bg-[#0F172A]/40 hover:bg-brand/10 border border-[#334155]/60 hover:border-brand/55 p-2.5 rounded-xl transition duration-155 group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 group-hover:text-white transition truncate max-w-[210px]">
                  {p.title}
                </span>
                <span className="text-[8px] uppercase tracking-widest font-mono text-brand bg-brand/10 px-1.5 py-0.5 rounded border border-brand/15 flex-shrink-0">
                  Load Preset
                </span>
              </div>
              <p className="text-[10px] text-slate-500 group-hover:text-[#94A3B8] mt-0.5 truncate">
                {p.desc}
              </p>
            </button>
          ))}
        </div>

        {/* Usage tracker for active billing conditions */}
        {activePlan === "Free Plan" ? (
          <div className="bg-[#162032]/40 border border-slate-800 p-3 rounded-xl space-y-1.5 select-none">
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-mono font-bold text-amber-500 uppercase flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                Daily Limit (Free Plan)
              </span>
              <span className="font-mono font-black text-white bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800 text-[9px]">
                {dailyUsageCount} / {maxUsageCount} Runs
              </span>
            </div>
            
            <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden border border-slate-900">
              <div 
                className={`h-full transition-all duration-300 ${
                  dailyUsageCount >= maxUsageCount 
                    ? "bg-rose-500" 
                    : dailyUsageCount >= 15 
                      ? "bg-amber-500" 
                      : "bg-[#A5CF83]"
                }`}
                style={{ width: `${Math.min(100, (dailyUsageCount / maxUsageCount) * 100)}%` }}
              />
            </div>

            <div className="flex justify-between items-center text-[9px] text-slate-450 leading-relaxed font-sans pt-0.5">
              <span>{Math.max(0, maxUsageCount - dailyUsageCount)} runs left today</span>
              <button
                type="button"
                onClick={onUpgradePlan}
                className="text-brand font-black hover:underline cursor-pointer flex items-center gap-0.5 uppercase tracking-wider text-[8px]"
              >
                <span>Upgrade</span>
                <ArrowRight className="w-2.5 h-2.5 text-brand" />
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-[#162032]/40 border border-slate-800 px-3 py-2 rounded-xl select-none flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-[#A5CF83]/10 border border-[#A5CF83]/20 flex items-center justify-center text-[#A5CF83]">
                <Check className="w-2.5 h-2.5" />
              </div>
              <div className="text-left font-sans leading-none">
                <div className="text-[9px] text-[#A5CF83] font-black uppercase tracking-wider">{activePlan} Active</div>
                <p className="text-[8px] text-slate-500 font-mono mt-0.5">Unlimited configurations</p>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={onAnalyze}
          disabled={safePromptText.length === 0}
          className={`w-full py-3 rounded-xl font-bold uppercase tracking-wider text-xs transition duration-200 cursor-pointer flex items-center justify-center gap-2 shadow-lg ${
            safePromptText.length > 0
              ? "bg-brand hover:bg-brand-hover text-slate-950 shadow-brand/15 active:scale-[0.98]"
              : "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
          }`}
        >
          <Zap className="w-4 h-4 animate-pulse text-slate-950" />
          <span className="font-sans font-black">
            {engineMode === "optimize" && "Optimize Prompt"}
            {engineMode === "reconstruct" && "Reconstruct Prompt"}
            {engineMode === "chat" && "Compress Dialogue Logs"}
            {engineMode === "agent" && "Streamline Agent Guidelines"}
          </span>
        </button>
      </div>

    </div>
  );
}
