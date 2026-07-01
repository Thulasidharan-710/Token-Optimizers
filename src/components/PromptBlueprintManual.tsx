import React, { useState } from "react";
import { 
  BookOpen, 
  Cpu, 
  Layers, 
  Zap, 
  Database, 
  TrendingDown, 
  Play, 
  ShieldAlert, 
  ChevronRight, 
  Sparkles,
  Award,
  Terminal,
  HelpCircle,
  FileCode
} from "lucide-react";

export default function PromptBlueprintManual() {
  const [activeTab, setActiveTab] = useState<"guide" | "rules" | "caching" | "models" | "techniques">("guide");

  return (
    <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-6 sm:p-8 space-y-6">
      
      {/* Manual Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand/10 border border-brand/25 text-brand flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Prompt Architecture & Optimization Manual</h3>
            <p className="text-xs text-[#94A3B8]">Expert guidelines for token minimization, output discipline, and Claude model routing</p>
          </div>
        </div>

        {/* Tab switcher buttons */}
        <div className="text-[10px] uppercase font-bold tracking-widest text-[#64748B] font-mono">
          Ref: EN-CLAUDE-3.5
        </div>
      </div>

      {/* Tabs list bar */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-1.5 p-1 bg-[#0F172A]/60 border border-slate-800/80 rounded-xl">
        <button
          onClick={() => setActiveTab("guide")}
          className={`py-2 px-2.5 rounded-lg text-center text-xs font-bold transition duration-200 cursor-pointer ${
            activeTab === "guide" 
              ? "bg-brand text-slate-950 font-black shadow-md shadow-brand/10" 
              : "text-[#94A3B8] hover:text-white hover:bg-[#1E293B]/40"
          }`}
        >
          1. Step-by-Step Guide
        </button>
        <button
          onClick={() => setActiveTab("rules")}
          className={`py-2 px-2.5 rounded-lg text-center text-xs font-bold transition duration-200 cursor-pointer ${
            activeTab === "rules" 
              ? "bg-brand text-slate-950 font-black shadow-md shadow-brand/10" 
              : "text-[#94A3B8] hover:text-white hover:bg-[#1E293B]/40"
          }`}
        >
          2. Design Rules
        </button>
        <button
          onClick={() => setActiveTab("caching")}
          className={`py-2 px-2.5 rounded-lg text-center text-xs font-bold transition duration-200 cursor-pointer ${
            activeTab === "caching" 
              ? "bg-brand text-slate-950 font-black shadow-md shadow-brand/10" 
              : "text-[#94A3B8] hover:text-white hover:bg-[#1E293B]/40"
          }`}
        >
          3. Prompt Caching
        </button>
        <button
          onClick={() => setActiveTab("models")}
          className={`py-2 px-2.5 rounded-lg text-center text-xs font-bold transition duration-200 cursor-pointer ${
            activeTab === "models" 
              ? "bg-brand text-slate-950 font-black shadow-md shadow-brand/10" 
              : "text-[#94A3B8] hover:text-white hover:bg-[#1E293B]/40"
          }`}
        >
          4. Claude Family
        </button>
        <button
          onClick={() => setActiveTab("techniques")}
          className={`py-2 px-2.5 rounded-lg text-center text-xs font-bold transition duration-200 cursor-pointer ${
            activeTab === "techniques" 
              ? "bg-brand text-slate-950 font-black shadow-md shadow-brand/10" 
              : "text-[#94A3B8] hover:text-white hover:bg-[#1E293B]/40"
          }`}
        >
          5. Model Techs
        </button>
      </div>

      {/* Tab Content Display */}
      <div className="min-h-[220px] pt-2">
        {activeTab === "guide" && (
          <div className="space-y-5 animate-fade-in">
            <div className="space-y-1.5">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono text-brand">
                <Play className="w-4 h-4 text-brand" /> Step-by-Step Service Workflow
              </h4>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                Learn how to utilize this optimizer service to refactor conversational instructions into strict, production-ready system vectors. Follow these four phases for complete token discipline:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-[#0F172A]/50 border border-slate-805/85 rounded-xl p-4 space-y-2 hover:border-brand/20 transition">
                <div className="font-mono text-xs font-black text-brand bg-brand/15 border border-brand/25 rounded-full w-6 h-6 flex items-center justify-center">01</div>
                <h5 className="text-xs font-bold text-white uppercase font-sans tracking-wide">Input & Sandbox</h5>
                <p className="text-[10.5px] text-slate-400 leading-relaxed">
                  Type your raw prompt, paste a draft, or click one of our highly verbose sandbox presets on the left panel.
                </p>
              </div>

              <div className="bg-[#0F172A]/50 border border-slate-805/85 rounded-xl p-4 space-y-2 hover:border-brand/20 transition">
                <div className="font-mono text-xs font-black text-brand bg-brand/15 border border-brand/25 rounded-full w-6 h-6 flex items-center justify-center">02</div>
                <h5 className="text-xs font-bold text-white uppercase font-sans tracking-wide">Linguistic Audit</h5>
                <p className="text-[10.5px] text-slate-400 leading-relaxed">
                  The engine automatically lists filler structures, politeness noise, repeated statements, and grades clarity and context metrics.
                </p>
              </div>

              <div className="bg-[#0F172A]/50 border border-slate-805/85 rounded-xl p-4 space-y-2 hover:border-brand/20 transition">
                <div className="font-mono text-xs font-black text-brand bg-brand/15 border border-brand/25 rounded-full w-6 h-6 flex items-center justify-center">03</div>
                <h5 className="text-xs font-bold text-white uppercase font-sans tracking-wide">Model Matcher</h5>
                <p className="text-[10.5px] text-slate-400 leading-relaxed">
                  View pricing forecasts and automated model recommendations mapped specifically to Claude Haiku, Sonnet, or Opus.
                </p>
              </div>

              <div className="bg-[#0F172A]/50 border border-slate-805/85 rounded-xl p-4 space-y-2 hover:border-brand/20 transition">
                <div className="font-mono text-xs font-black text-brand bg-brand/15 border border-brand/25 rounded-full w-6 h-6 flex items-center justify-center">04</div>
                <h5 className="text-xs font-bold text-white uppercase font-sans tracking-wide">Compile & Copy</h5>
                <p className="text-[10.5px] text-slate-400 leading-relaxed">
                  Extract the structural markdown layout (Role, Task, Requirements, Output Format) with zero-redundancy tokens.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "rules" && (
          <div className="space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono text-brand">
                  <Terminal className="w-4 h-4 text-brand" /> Prompt Designing, Structuring & Output Discipline
                </h4>
                <p className="text-xs text-[#94A3B8]">Core rules for writing compact, authoritativeinstructions rather than natural prose</p>
              </div>
              <div className="text-[10px] text-emerald-400 bg-emerald-900/25 px-2 py-0.5 rounded border border-emerald-500/20 font-bold uppercase tracking-wider h-fit w-fit font-mono">
                Tokens Saved: up to 55%
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-[#0F172A]/40 border border-slate-800 p-4.5 rounded-xl space-y-2.5">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-brand" />
                  <h5 className="text-xs font-bold text-white uppercase">Prompt Designing</h5>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  LLMs evaluate probability matrices. Friendly preambles ("please kindly, would you find the time") add conversational bias, dilute functional clarity, and raise token counts. Use active imperative verbs (e.g., <strong>"Write"</strong>, <strong>"Format"</strong>, <strong>"Summarize"</strong>) to maintain strict control.
                </p>
              </div>

              <div className="bg-[#0F172A]/40 border border-slate-800 p-4.5 rounded-xl space-y-2.5">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-brand" />
                  <h5 className="text-xs font-bold text-white uppercase">Structuring Layout</h5>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Always construct prompts in a predictable systemic order. Segmenting instructions into <strong>Role</strong>, <strong>Task</strong>, <strong>Requirements</strong>, <strong>Output Format</strong>, and <strong>Expected Result</strong> helps the models map attention heads to variables correctly, removing ambiguity.
                </p>
              </div>

              <div className="bg-[#0F172A]/40 border border-slate-800 p-4.5 rounded-xl space-y-2.5">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-brand" />
                  <h5 className="text-xs font-bold text-white uppercase">Output Discipline</h5>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Output tokens cost up to 5 times more than input tokens. Enforce absolute output discipline in your system directions: explicitly ban chatty greetings ("Here is your code:") and helpful conclusions. Mandate raw, structural responses only (like valid JSON or direct blocks) to lower costs.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "caching" && (
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono text-brand">
                  <Database className="w-4 h-4 text-brand" /> Claude Prompt Caching ("Prompt Catching")
                </h4>
                <p className="text-xs text-[#94A3B8]">How to cache blocks, structure identifiers, and slash repetitive operational costs</p>
              </div>
              <div className="text-[10px] text-emerald-400 bg-emerald-900/25 px-2 py-0.5 rounded border border-emerald-500/20 font-bold uppercase tracking-wider h-fit w-fit font-mono">
                Cost Saved: up to 90%
              </div>
            </div>

            <div className="bg-[#0F172A]/40 border border-slate-805/85 rounded-xl p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 leading-relaxed">
                <div className="space-y-2.5 text-[11px] text-slate-400">
                  <h5 className="text-xs font-bold text-white uppercase">The Claude Caching Principle</h5>
                  <p>
                    Anthropic's Claude supports <strong>Prompt Caching</strong> for sequences larger than 1,024 tokens. This allows you to cache static resources: large documentation, background catalogs, developer guidelines, or API spec maps.
                  </p>
                  <p>
                    When a caching breakpoint is matched, incoming tokens are parsed at up to **90% discount** compared to conventional input costs, boosting speed and lowering multi-turn latency dramatically.
                  </p>
                </div>

                <div className="space-y-3 bg-[#0F172A] border border-slate-800 p-4 rounded-xl font-mono text-[10.5px]">
                  <span className="text-brand font-bold text-[9px] block uppercase tracking-widest">XML Envelopes Setup (Recommended)</span>
                  <div className="space-y-1.5 text-slate-300">
                    <div>{`<instructions>`}</div>
                    <div className="text-slate-505 pl-4">{`<!-- Standard systemic prompt guidelines -->`}</div>
                    <div>{`</instructions>`}</div>
                    <div>{`<context_database>`}</div>
                    <div className="text-slate-505 pl-4">{`<!-- Static reference facts or customer data table -->`}</div>
                    <div>{`</context_database>`}</div>
                    <div>{`<user_query>`}</div>
                    <div className="text-slate-200 pl-4">{`Process custom ticket...`}</div>
                    <div>{`</user_query>`}</div>
                  </div>
                </div>
              </div>
              
              <div className="text-[10.5px] bg-[#1E293B] border border-slate-700/60 rounded-lg p-3 text-[#94A3B8] leading-relaxed">
                <strong>Crucial Caching Rule:</strong> Always place static, heavy data structures (documentation, databases, rulesets) at the <strong>beginning</strong> of your prompts, and dynamic variables (the active user instructions) at the very <strong>end</strong>. Placing dynamic items first will invalidate the cached prefix, losing pricing advantages.
              </div>
            </div>
          </div>
        )}

        {activeTab === "models" && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono text-brand">
                <Cpu className="w-4 h-4 text-brand" /> Detailed Claude Model Ecosystem Profiles
              </h4>
              <p className="text-xs text-[#94A3B8]">The specialized Anthropic Claude models configured in the optimizer index:</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              
              {/* Claude 3.5 Haiku Profile */}
              <div className="bg-[#0F172A]/40 border border-slate-800/80 rounded-xl p-4.5 space-y-3 relative group overflow-hidden">
                <div className="absolute top-0 right-0 p-2 font-mono text-[9px] text-[#A5CF83] bg-[#A5CF83]/5 rounded-bl border-l border-b border-emerald-950/20 font-black">
                  $0.80 / M
                </div>

                <div className="space-y-0.5">
                  <h5 className="text-xs font-black text-white">Claude 3.5 Haiku</h5>
                  <span className="text-[9px] font-bold text-[#A5CF83] uppercase tracking-wider font-mono">Ultra-Fast Efficiency</span>
                </div>

                <div className="space-y-2 text-[11px] text-slate-400 leading-relaxed font-sans">
                  <p>
                    Designed for minimal latency, rapid query loops, high-volume processing, data cleansing, JSON formatting, or straightforward keyword tag extractions.
                  </p>
                  <p className="border-t border-slate-800 pt-2 text-[10px] text-slate-500 font-mono">
                    • Input: $0.80 / Million<br />
                    • Output: $4.00 / Million<br />
                    • Context: 200,000 tokens
                  </p>
                </div>
              </div>

              {/* Claude 3.5 Sonnet Profile */}
              <div className="bg-[#0F172A]/40 border border-slate-800/80 rounded-xl p-4.5 space-y-3 relative group overflow-hidden border-brand/20">
                <div className="absolute top-0 right-0 p-2 font-mono text-[9px] text-brand bg-brand/5 rounded-bl border-l border-b border-brand/20 font-black">
                  $3.00 / M
                </div>

                <div className="space-y-0.5">
                  <h5 className="text-xs font-black text-white">Claude 3.5 Sonnet</h5>
                  <span className="text-[9px] font-bold text-brand uppercase tracking-wider font-mono">Precision Balanced Standard</span>
                </div>

                <div className="space-y-2 text-[11px] text-slate-400 leading-relaxed font-sans">
                  <p>
                    Excellent logic fidelity, complex multi-file codebase reasoning, advanced UI architecture design, creative writing edits, and agent workflows.
                  </p>
                  <p className="border-t border-slate-800 pt-2 text-[10px] text-slate-500 font-mono">
                    • Input: $3.00 / Million<br />
                    • Output: $15.00 / Million<br />
                    • Context: 200,000 tokens
                  </p>
                </div>
              </div>

              {/* Claude 3 Opus Profile */}
              <div className="bg-[#0F172A]/40 border border-slate-800/80 rounded-xl p-4.5 space-y-3 relative group overflow-hidden">
                <div className="absolute top-0 right-0 p-2 font-mono text-[9px] text-[#ECB65F] bg-[#ECB65F]/5 rounded-bl border-l border-b border-[#ECB65F]/15 font-black">
                  $15.00 / M
                </div>

                <div className="space-y-0.5">
                  <h5 className="text-xs font-black text-white">Claude 3 Opus</h5>
                  <span className="text-[9px] font-bold text-[#ECB65F] uppercase tracking-wider font-mono">Theoretical Intelligence</span>
                </div>

                <div className="space-y-2 text-[11px] text-slate-400 leading-relaxed font-sans">
                  <p>
                    Highly academic, deep statistical audits, theoretical scientific/math structures, risk forecasting analysis, and strategic multi-layered planning.
                  </p>
                  <p className="border-t border-slate-800 pt-2 text-[10px] text-slate-500 font-mono">
                    • Input: $15.00 / Million<br />
                    • Output: $75.00 / Million<br />
                    • Context: 200,000 tokens
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}

        {activeTab === "techniques" && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono text-brand">
                <Award className="w-4 h-4 text-brand" /> Crafting Specific Prompts for Selective Model Techniques
              </h4>
              <p className="text-xs text-[#94A3B8]">Maximize reasoning and quality using specific techniques tailored to each Claude architecture:</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs text-slate-350">
              <div className="space-y-2 bg-[#0F172A]/40 border border-slate-800 p-4 rounded-xl">
                <div className="h-6 w-fit px-2 rounded-md bg-[#A5CF83]/10 text-[#A5CF83] flex items-center justify-center text-[10px] uppercase font-mono font-bold border border-[#A5CF83]/15">
                  Haiku Optimization Techniques
                </div>
                <ul className="space-y-1.5 text-[11px] leading-relaxed list-disc list-inside">
                  <li><strong>Compress instructions:</strong> Use compact bullet points instead of long expository setup blocks.</li>
                  <li><strong>Provide 1-2 examples:</strong> Haiku learns rapidly through high-intensity, concise few-shot prompt examples.</li>
                  <li><strong>Enforce strict JSON schemas:</strong> Haiku runs beautifully as a parser of clean structural keys.</li>
                </ul>
              </div>

              <div className="space-y-2 bg-[#0F172A]/40 border border-slate-800 p-4 rounded-xl">
                <div className="h-6 w-fit px-2 rounded-md bg-brand/15 text-brand flex items-center justify-center text-[10px] uppercase font-mono font-bold border border-brand/15">
                  Sonnet Optimization Techniques
                </div>
                <ul className="space-y-1.5 text-[11px] leading-relaxed list-disc list-inside">
                  <li><strong>Use XML Tag parameters:</strong> Nest codebase files dynamically under {`<file name="...">`} to organize structural contexts.</li>
                  <li><strong>Provide logical system instructions:</strong> Write clear step-by-step thinking instructions to prevent logical drift.</li>
                  <li><strong>Define strict roles:</strong> Give Sonnet a targeted role (e.g. "Senior Security Engineer") to set its logic boundaries.</li>
                </ul>
              </div>

              <div className="space-y-2 bg-[#0F172A]/40 border border-slate-800 p-4 rounded-xl">
                <div className="h-6 w-fit px-2 rounded-md bg-[#ECB65F]/10 text-[#ECB65F] flex items-center justify-center text-[10px] uppercase font-mono font-bold border border-[#ECB65F]/15">
                  Opus Optimization Techniques
                </div>
                <ul className="space-y-1.5 text-[11px] leading-relaxed list-disc list-inside">
                  <li><strong>Chain-of-Thought (CoT):</strong> Command Opus to outline its step-by-step logic first before stating outcomes.</li>
                  <li><strong>Multi-layered guidelines:</strong> Provide comprehensive constraints. Opus has exceptional capability for complex specifications.</li>
                  <li><strong>Cross-variable checks:</strong> Opus can auditing variables against distinct, massive document stores.</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
