/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Clipboard, 
  Check, 
  Sparkles, 
  Layers, 
  HelpCircle,
  FileCode,
  ShieldCheck,
  CheckCircle2,
  Sliders,
  Maximize2,
  Eye,
  Braces,
  Cpu,
  Download,
  BookmarkPlus,
  Database,
  MessageSquare,
  Wrench,
  Zap
} from "lucide-react";
import { 
  optimizePromptText, 
  compressContextText, 
  compressChatHistoryText, 
  optimizeSystemAndTools, 
  reconstructPromptText, 
  estimateClaudeTokens 
} from "../utils/analyzer";
import { PromptIssue } from "../types";

const DOMAIN_PRESETS: Record<string, {
  roles: { value: string; label: string; desc: string }[];
  objectives: { value: string; label: string; desc: string }[];
  contexts: { value: string; label: string; desc: string }[];
}> = {
  "Generative Art & Graphic Design": {
    roles: [
      {
        label: "AI Art Director & Visual Architect",
        value: "Elite AI Art Director & Master Visual Prompt Engineer",
        desc: "Optimized for visual composition, lightning, cinematic aspects, precise style adjectives, and high-fidelity textures."
      },
      {
        label: "Concept Artist & Illustrator",
        value: "Professional Narrative Concept Artist & Character Concept Illustrator",
        desc: "Tailored for unique character anatomy detailing, thematic costuming, props, and setting layout blueprints."
      },
      {
        label: "3D Render & Material Expert",
        value: "Lead Unreal Engine 3D Environment Render & Material Shader Specialist",
        desc: "Focused on physical attributes, octane render engine commands, material roughness, raytraced reflection bounds, and lens physics."
      }
    ],
    objectives: [
      {
        label: "Cinematic Visual Prompt blueprint",
        value: "Deconstruct the creative idea into a rich, hyper-descriptive prompt sequence outlining high-impact visual terminology, lighting, medium, and atmosphere modifiers.",
        desc: "Standard artistic framework to achieve jaw-dropping visuals"
      },
      {
        label: "Cohesive Character Sheet Specs",
        value: "Draft a unified and precise character asset description layout defining specific poses, color palette consistency, facial expressions, and clothing detail bounds.",
        desc: "Excellent for game design or graphic layout consistency"
      },
      {
        label: "Photorealistic Material Render",
        value: "Generate a photorealistic scene directive outlining precise material properties, lens depth of field (DoF), and complex studio ambient lighting modifiers.",
        desc: "Optimized for highly realistic physical renders on Midjourney/DALL-E"
      }
    ],
    contexts: [
      {
        label: "Interactive Creative Studio Canvas",
        value: "The graphic assets will be produced by state-of-the-art diffusion engines (e.g., Midjourney v6, DALL-E 3). Use high contrast, descriptive language, and specific visual modifiers without conversational filler.",
        desc: "Perfect for generative art software suites"
      },
      {
        label: "Commercial Print & Poster Layout",
        value: "The output is formatted for high-resolution print media and premium display posters. Style parameters must yield crisp shapes, zero physical artifacts, and bold visual patterns.",
        desc: "Tuned for print poster, physical canvas, or banner merchandise"
      },
      {
        label: "Digital Web App Visual Element",
        value: "The artifact serves as a prominent hero asset or layout backdrop for a modern web application. Prioritize color harmony, clean composition layouts, and high visual engagement.",
        desc: "Optimized for web integration"
      }
    ]
  },
  "Frontend Web Development": {
    roles: [
      {
        label: "Premium UI/UX Frontend Architect",
        value: "Expert Frontend Architect & Senior UI/UX Engineer",
        desc: "Optimized for visual hierarchy, responsive layout components, and clean CSS architectures."
      },
      {
        label: "React State & Performance Special Agent",
        value: "Senior React engineer specializing in lightweight hooks, state management, and memoization.",
        desc: "Ideal for responsive applications requiring advanced reactive controls and performance tuning."
      },
      {
        label: "Highly Accessible Web Specialist (WCAG)",
        value: "Elite Web Accessibility Specialist (WCAG 2.2 AA compliant focus)",
        desc: "Best for building compliant, semantically rich HTML and ARIA-guided component states."
      }
    ],
    objectives: [
      {
        label: "Production-ready Components",
        value: "Transform raw requirements into premium, visual-rich, responsive frontend components scaling with absolute pixel-perfection.",
        desc: "Standard balanced objective for highly polished layouts"
      },
      {
        label: "High Performance Web Core",
        value: "Refactor user layouts into lightweight, highly performant DOM trees with minimal assets and fast load times.",
        desc: "Focused on Core Web Vitals and light page weight"
      },
      {
        label: "Strict Functional Logic",
        value: "Deconstruct mock interfaces into flawless interactive React/TypeScript codeblocks with secure validation states.",
        desc: "Focused on robust state handling and mock simulation"
      }
    ],
    contexts: [
      {
        label: "Modern Web Sandbox",
        value: "The operator is compiling components in a modern Vite/React sandbox with Tailwind CSS. Deliver fully standalone codeblocks.",
        desc: "Provides sandbox-compatible imports and ready-made styles"
      },
      {
        label: "Legacy Integration Mode",
        value: "The application is part of a complex enterprise micro-frontend. Code must avoid global side effects and integrate safely.",
        desc: "Ensures defensive containment and avoids styled side-effects"
      },
      {
        label: "Experimental Visual Stage",
        value: "The customer represents an ultra-chic modern tech startup. Visually striking typography and layout rhythm are critical.",
        desc: "Tuned for high visual interest and distinctive visual styling"
      }
    ]
  },
  "Software Engineering": {
    roles: [
      {
        label: "Principal Systems Developer & Architect",
        value: "Lead Software Systems Architect & Core Algorithm Designer",
        desc: "Default for rigorous algorithmic complexity analysis and modular code architecture."
      },
      {
        label: "Defensive Security Auditor",
        value: "Elite Defensive Security Analyst & Senior QA Engineer",
        desc: "Best for catching data edge cases, validating boundaries, and enforcing safe error recovery states."
      },
      {
        label: "Data Pipeline & Analytics Engineer",
        value: "Senior Database & High-Throughput Analytics Engineer",
        desc: "Tailored for database query performance, high-frequency stream filtering, and data processing pipelines."
      }
    ],
    objectives: [
      {
        label: "Optimized Structured Algorithm",
        value: "Transform user specifications into highly-optimized, bug-free algorithmic models obeying strict memory and runtime parameters.",
        desc: "Optimizes time/space complexity (e.g. O(N))"
      },
      {
        label: "Hardened Enterprise Routine",
        value: "Generate robust, heavily tested enterprise logic with defensive inputs coverage, complete types, and transparent error stacks.",
        desc: "Focuses on exception coverage and strict static checking"
      },
      {
        label: "Minimalist Scripting Logic",
        value: "Synthesize essential commands into lightweight, readable scripting routines with zero redundant operations.",
        desc: "Saves tokens by packing functionality tightly"
      }
    ],
    contexts: [
      {
        label: "Production Container Environment",
        value: "The script runs in a microservices backend container with secure isolation. Efficiency, logging, and performance are first priorities.",
        desc: "Tuned for secure, lightweight execution in Node/Python runs"
      },
      {
        label: "High Reliability Mainframe",
        value: "The logic handles critical transactions. Any unhandled exception could interrupt user workflow. Enforce total coverage.",
        desc: "Prevents app crashes with extensive checks"
      },
      {
        label: "Fast Prototype Stage",
        value: "The engineer is building a light developer utility prototype. High readability and rapid conceptual testing take precedence.",
        desc: "Ideal for swift comprehension and mock integration"
      }
    ]
  },
  "Creative Copywriting & Editing": {
    roles: [
      {
        label: "Elite Editorial Stylist & Editor",
        value: "Elite Editorial Copywriter & High-Performance Content Synthesizer",
        desc: "Tailored for clear, punchy copywriting or high-density executive briefs."
      },
      {
        label: "SEO Growth Marketing Specialist",
        value: "Lead Conversion Copywriter & SEO Search Optimizer",
        desc: "Engineered to maximize hook engagement, clean readability headers, and search rankings."
      },
      {
        label: "Strategic Corporate Spokesperson",
        value: "Chief Communications Officer & Corporate Relations Strategist",
        desc: "Formulates highly structured, formal corporate copy with delicate diplomatic tone."
      }
    ],
    objectives: [
      {
        label: "High-density Content Synthesis",
        value: "Synthesize extensive complex documents into compact, highly-scannable summaries highlighting essential core metrics.",
        desc: "Increases content density and prunes verbose preambles"
      },
      {
        label: "Engaging Conversion Copy",
        value: "Refactor raw descriptions into persuasive, punchy narrative components that capture attention immediately in active voice.",
        desc: "Tuned for active voice, magnetic hooks and reader action"
      },
      {
        label: "Rigorous Analytical Critique",
        value: "Perform an objective, logical, and evidence-driven analysis of inputs, compiling structured critiques with zero biases.",
        desc: "Provides critical evaluations with structural evidence"
      }
    ],
    contexts: [
      {
        label: "Executive Dashboard Report",
        value: "The output will be read directly by executive team leadership. Use ultra-professional tone, concise language, and zero filler.",
        desc: "Saves time for busy decision makers with executive bullet styles"
      },
      {
        label: "Modern SaaS Website Platform",
        value: "The text will serve as key copy on a public-facing digital application interface. Keep instructions light and human-centric.",
        desc: "Optimized for modern screen reading grids"
      },
      {
        label: "Global Academic Bulletin",
        value: "The reader expects a technical research publication format. Support ideas with structural points in passive or formal third person.",
        desc: "Strict professional standard with precise vocabulary"
      }
    ]
  },
  "General Strategy & Support": {
    roles: [
      {
        label: "Principal Subject Matter Consultant",
        value: "Specialized Principal Subject Matter Consultant",
        desc: "Standard generalist persona matching miscellaneous planning tasks."
      },
      {
        label: "Socratic Logic & Inquiry Coach",
        value: "Deductive Problem Solver & Socratic Mentorship Architect",
        desc: "Guides step-by-step reasoning tree and questions logical leaps."
      },
      {
        label: "Executive Operations Strategist",
        value: "Senior Operations Consultant & Project Strategy Director",
        desc: "Excellent for planning, roadmaps, step breakdowns, and management tasks."
      }
    ],
    objectives: [
      {
        label: "General Structured Problem Solving",
        value: "Analyze complex inputs and derive clean, highly actionable structural pathways resolving all sub-targets sequentially.",
        desc: "Default analytical planning framework"
      },
      {
        label: "Compact Executive Bullet Analysis",
        value: "Deduplicate overlapping options and generate a clear, executive roadmap with strict prioritization parameters.",
        desc: "Saves token volume while identifying critical milestones"
      },
      {
        label: "Step-by-Step Strategic Playbook",
        value: "Create a modular, detailed operational playbook with clear milestones, risks, and criteria for success.",
        desc: "Highly descriptive planning templates"
      }
    ],
    contexts: [
      {
        label: "Strategic Sandbox Workspace",
        value: "The operator is managing multiple operational threads. Provide outputs that align seamlessly with enterprise strategy standards.",
        desc: "Standard workspace-friendly, enterprise-ready context"
      },
      {
        label: "Dynamic Critical Hotfix",
        value: "High-priority, fast-paced decision block. Output needs to minimize description and go straight to practical checklists.",
        desc: "Designed for immediate executive resolution steps"
      },
      {
        label: "Educational Growth Environment",
        value: "The context requires high transparency. Explain complicated concepts using friendly metaphors with zero complex jargon.",
        desc: "Simplifies answers for swift cognitive integration"
      }
    ]
  }
};

interface OptimizedOutputProps {
  promptText: string;
  issues?: PromptIssue[];
  engineMode?: "optimize" | "reconstruct" | "chat" | "agent";
  reconstruction?: any;
  isLoggedIn?: boolean;
  onSaveToLibrary?: (synthesizedText: string, outputStyle: "xml" | "structured") => void;
  analysis?: any;
  onEngineModeChange?: (mode: "optimize" | "reconstruct" | "chat" | "agent") => void;
}

export default function OptimizedOutput({ 
  promptText: rawPromptText, 
  issues = [], 
  engineMode = "optimize", 
  reconstruction,
  isLoggedIn = false,
  onSaveToLibrary,
  analysis,
  onEngineModeChange
 }: OptimizedOutputProps) {
  const promptText = rawPromptText || "";
  const [copiedState, setCopiedState] = useState(false);
  const [showDiff, setShowDiff] = useState(true);
  
  // Track active representation layout dynamically inside standard/expert panels
  const [activeOutputMode, setActiveOutputMode] = useState<"optimize" | "reconstruct" | "chat" | "agent">("optimize");

  React.useEffect(() => {
    if (engineMode) {
      setActiveOutputMode(engineMode);
    }
  }, [engineMode]);

  const handleModeChangeLocal = (mode: "optimize" | "reconstruct" | "chat" | "agent") => {
    setActiveOutputMode(mode);
    if (onEngineModeChange) {
      onEngineModeChange(mode);
    }
  };

  // Dynamic output modifiers for missing qualities
  const [outputStyle, setOutputStyle] = useState<"structured" | "xml">("xml"); // default to XML "jt format" for high efficiency
  const [enableClarityBooster, setEnableClarityBooster] = useState(true);
  const [enableStrictConstraints, setEnableStrictConstraints] = useState(true);
  const [enableTokenEfficiency, setEnableTokenEfficiency] = useState(false);

  // States for customizable Reconstruction parameters
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [selectedObjective, setSelectedObjective] = useState<string>("");
  const [selectedContext, setSelectedContext] = useState<string>("");
  const [activeReconstructKey, setActiveReconstructKey] = useState<string>("");

  // Derive initial structural components or Reconstruction variables
  const isReconstruct = activeOutputMode === "reconstruct";
  
  let synthesizedText = "";
  let role = "";
  let task = "";
  let requirements: string[] = [];
  let outputFormat = "";
  let expectedResult = "";

  // Pull precalculated state vectors if standard engines or custom analysis elements match
  if (isReconstruct) {
    const currentRecon = analysis?.computedModes?.reconstruct?.reconstruction || reconstruction || reconstructPromptText(promptText);
    
    // Sync state if props change (or on initial load)
    if (activeReconstructKey !== currentRecon.reconstructedFull) {
      setActiveReconstructKey(currentRecon.reconstructedFull);
      setSelectedRole(currentRecon.role);
      setSelectedObjective(currentRecon.objective);
      setSelectedContext(currentRecon.context);
    }

    const currentRole = selectedRole || currentRecon.role;
    const currentObjective = selectedObjective || currentRecon.objective;
    const currentContext = selectedContext || currentRecon.context;
    const recoveredContext = currentRecon.recoveredContext || [];
    const extractedRequirements = currentRecon.extractedRequirements || [];
    const constraints = currentRecon.constraints || [];
    const successCriteria = currentRecon.successCriteria || "";
    const outputFormatVal = currentRecon.outputFormat || "";

    if (outputStyle === "xml") {
      synthesizedText = `<role>\n${currentRole}\n</role>\n\n<objective>\n${currentObjective}\n</objective>\n\n<context>\n${currentContext}\n</context>\n\n<recovered_context>\n${recoveredContext.map((c: string) => `- ${c}`).join("\n")}\n</recovered_context>\n\n<requirements>\n${extractedRequirements.map((r: string) => `- ${r}`).join("\n")}\n</requirements>\n\n<constraints>\n${constraints.map((c: string) => `- ${c}`).join("\n")}\n</constraints>\n\n<success_criteria>\n${successCriteria}\n</success_criteria>\n\n<output_format>\n${outputFormatVal}\n</output_format>`;
    } else {
      synthesizedText = `# ROLE\n${currentRole}\n\n# OBJECTIVE\n${currentObjective}\n\n# CONTEXT\n${currentContext}\n\n# IDEAL RECOVERED CONTEXT\n${recoveredContext.map((c: string) => `- ${c}`).join("\n")}\n\n# REQUIREMENTS\n${extractedRequirements.map((r: string) => `- ${r}`).join("\n")}\n\n# CONSTRAINTS\n${constraints.map((c: string) => `- ${c}`).join("\n")}\n\n# SUCCESS CRITERIA\n${successCriteria}\n\n# OUTPUT FORMAT\n${outputFormatVal}`;
    }

    role = currentRole;
    task = currentObjective;
    requirements = [...extractedRequirements];
    outputFormat = outputFormatVal;
    expectedResult = successCriteria;
  } else if (activeOutputMode === "context") {
    const currentContextData = analysis?.computedModes?.context || compressContextText(promptText);
    synthesizedText = currentContextData.text;
  } else if (activeOutputMode === "chat") {
    const currentChatData = analysis?.computedModes?.chat || compressChatHistoryText(promptText);
    synthesizedText = currentChatData.text;
  } else if (activeOutputMode === "agent") {
    const currentAgentData = analysis?.computedModes?.agent || optimizeSystemAndTools(promptText);
    synthesizedText = currentAgentData.text;
  } else {
    // optimize (Standard Prompt compression)
    const parsed = optimizePromptText(promptText);
    role = parsed.role;
    task = parsed.task;
    requirements = [...parsed.requirements];
    outputFormat = parsed.outputFormat;
    expectedResult = parsed.expectedResult;

    // 1. Arouse Clarity (Clarity Booster)
    if (enableClarityBooster) {
      role = `${role} (with absolute situational precision and context depth)`;
      task = `${task} after resolving all inherent logical ambiguities.`;
      if (!requirements.some(r => r.toLowerCase().includes("ambiguit"))) {
        requirements.push("Explicitly identify and clarify ambiguous instructions before executing output structures.");
      }
      if (!requirements.some(r => r.toLowerCase().includes("edge case"))) {
        requirements.push("Proactively analyze and verify edge cases relative to operational context.");
      }
    }

    // 2. Maximize Constraints (Strict Constraints Rule)
    if (enableStrictConstraints) {
      if (!requirements.some(r => r.toLowerCase().includes("conversational") || r.toLowerCase().includes("apologiz"))) {
        requirements.push("Banned: Conversational preambles, introductory apologies, metadata remarks, and helpful conclusions.");
        requirements.push("Output format MUST strictly comply with structural templates. Never drift from requested guidelines.");
      }
    }

    // 3. Peak Token Efficiency
    if (enableTokenEfficiency) {
      role = role.replace(/Specialized\s+/gi, "").replace(/Expert\s+/gi, "Lead ").trim();
      task = task.replace(/Perform\s+instructions\s+with\s+high\s+attention\s+to\s+specifications/gi, "Execute task cleanly to constraints").trim();
      requirements = requirements.map(r => 
        r.replace(/Adhere\s+strictly\s+to\s+/gi, "Comply with ")
         .replace(/with\s+zero\s+conversational\s+fillers/gi, "compactly")
         .trim()
      );
    }

    // 4. XML Tagging ("jt format") vs Standard Structured MD
    if (outputStyle === "xml") {
      synthesizedText = `<role>\n${role}\n</role>\n\n<task>\n${task}\n</task>\n\n<constraints>\n${requirements.map(r => `- ${r}`).join("\n")}\n</constraints>\n\n<output_format>\n${outputFormat}\n</output_format>\n\n<expected_result>\n${expectedResult}\n</expected_result>`;
    } else {
      synthesizedText = `Role:\n${role}\n\nTask:\n${task}\n\nRequirements:\n${requirements.map(r => `- ${r}`).join("\n")}\n\nOutput Format:\n${outputFormat}\n\nExpected Result:\n${expectedResult}`;
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(synthesizedText);
      setCopiedState(true);
      setTimeout(() => {
        setCopiedState(false);
      }, 2000);
    } catch (err) {
      alert("Failed to copy. Please manually select and copy.");
    }
  };

  const handleDownloadFile = () => {
    try {
      const element = document.createElement("a");
      const file = new Blob([synthesizedText], { type: "text/plain;charset=utf-8" });
      element.href = URL.createObjectURL(file);
      element.download = outputStyle === "xml" ? "optimized-prompt.xml" : "optimized-prompt.txt";
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    } catch (err) {
      alert("Encountered export error.");
    }
  };

  // Helper to render original text with strikethrough highlights of verbose fluff / typos
  const renderInteractiveDiffOriginal = () => {
    if (!promptText) return null;
    
    // Sort issues by length descending so we don't replace substrings incorrectly
    const affectedTerms = Array.from(new Set(
      (issues || []).map(i => i.affectedText).filter((t): t is string => !!t && t.trim().length > 0)
    )).sort((a, b) => b.length - a.length);

    if (affectedTerms.length === 0) {
      return (
        <div className="text-xs font-mono text-slate-400 bg-[#0F172A]/30 p-4 border border-slate-800 rounded-xl leading-relaxed">
          {promptText}
        </div>
      );
    }

    // Escape regex strings safely
    const escapedTerms = affectedTerms.map(t => t.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'));
    const regex = new RegExp(`(${escapedTerms.join('|')})`, 'g');
    const parts = promptText.split(regex);

    return (
      <div className="text-xs font-mono text-slate-300 leading-relaxed break-words bg-[#0F172A]/30 p-4 border border-slate-800 rounded-xl max-h-[150px] overflow-y-auto">
        {parts.map((part, idx) => {
          if (affectedTerms.includes(part)) {
            const correspondingIssue = (issues || []).find(i => i.affectedText === part);
            return (
              <span 
                key={idx}
                className="bg-rose-950/50 text-rose-300 line-through decoration-rose-500/80 decoration-1 px-1.5 py-0.5 rounded mx-0.5 border border-rose-800/40 hover:bg-rose-900/30 transition cursor-help inline-block font-bold"
                title={correspondingIssue ? `${correspondingIssue.message}: ${correspondingIssue.suggestion}` : "Pruned boilerplate"}
              >
                {part}
              </span>
            );
          }
          return <span key={idx}>{part}</span>;
        })}
      </div>
    );
  };

  if (!promptText.trim()) {
    return (
      <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-6 flex flex-col items-center justify-center text-center py-12 space-y-3">
        <div className="w-12 h-12 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-500 flex items-center justify-center">
          <FileCode className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-slate-350 uppercase tracking-wider">Optimized Structuring Waiting</h4>
          <p className="text-xs text-slate-500 max-w-sm">
            Provide a prompt in the input workspace and click optimize to auto-generate high-performance Claude XML frameworks instantly.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-6 space-y-6">
      
      {/* Title block with copy button action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Transformed Structured Prompt</h3>
          </div>
          <p className="text-[11px] text-[#94A3B8]">Anthropic Claude-Compiler optimized format with structured roles and boundaries</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Save to Library button */}
          {onSaveToLibrary && (
            <button
              type="button"
              onClick={() => onSaveToLibrary(synthesizedText, outputStyle)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer bg-slate-800/80 border border-slate-700 hover:border-brand text-slate-300 hover:text-[#A5CF83]"
              title={isLoggedIn ? "Save optimized prompt to your secure library" : "Log in to save optimized prompt"}
            >
              <BookmarkPlus className="w-4 h-4 text-brand" />
              <span>Save to Library</span>
            </button>
          )}

          {/* Download button */}
          <button
            onClick={handleDownloadFile}
            className="px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer bg-slate-800/80 border border-slate-700 hover:border-brand text-slate-300 hover:text-white"
            title="Download prompt file"
          >
            <Download className="w-4 h-4" />
            <span className="hidden md:inline">Download</span>
          </button>

          {/* Copy button */}
          <button
            onClick={handleCopy}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer border ${
              copiedState 
                ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-400" 
                : "bg-brand/10 hover:bg-brand/20 border-brand/30 text-brand hover:text-white"
            }`}
          >
            {copiedState ? (
              <>
                <Check className="w-4 h-4" />
                <span>Copied Code!</span>
              </>
            ) : (
              <>
                <Clipboard className="w-4 h-4" />
                <span>Copy Optimized Prompt</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Unified Multi-Mode Output Switcher (Single Prompt Multi-Application) */}
      <div className="bg-[#101726]/50 border border-slate-800/80 p-3 rounded-xl space-y-2">
        <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono flex items-center gap-1.5 px-1 pb-1">
          <Layers className="w-3.5 h-3.5 text-brand" />
          <span>Apply Single Input Prompt to multiple compiler targets:</span>
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5">
          {[
            { id: "optimize", label: "Compressor", icon: Zap, color: "text-brand" },
            { id: "reconstruct", label: "Reconstruct", icon: Layers, color: "text-brand" },
            { id: "chat", label: "Chat Memory", icon: MessageSquare, color: "text-cyan-400" },
            { id: "agent", label: "Agent System", icon: Wrench, color: "text-emerald-500" }
          ].map((item) => {
            const isActive = activeOutputMode === item.id;
            const IconComponent = item.icon;
            
            // Fetch token count
            let tCount = 0;
            if (item.id === "optimize") {
              tCount = analysis?.computedModes?.optimize?.tokens || estimateClaudeTokens(optimizePromptText(promptText).optimizedFull);
            } else if (item.id === "reconstruct") {
              tCount = analysis?.computedModes?.reconstruct?.tokens || estimateClaudeTokens(reconstructPromptText(promptText).reconstructedFull);
            } else if (item.id === "chat") {
              tCount = analysis?.computedModes?.chat?.tokens || estimateClaudeTokens(compressChatHistoryText(promptText).compressedMemory);
            } else if (item.id === "agent") {
              tCount = analysis?.computedModes?.agent?.tokens || estimateClaudeTokens(optimizeSystemAndTools(promptText).optimizedAgentPrompt);
            }
            
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleModeChangeLocal(item.id as any)}
                className={`py-2 px-1.5 rounded-lg text-xs font-bold transition flex flex-col items-center justify-center gap-1.5 border cursor-pointer ${
                  isActive 
                    ? "bg-slate-800 border-brand text-white shadow-lg shadow-brand/5" 
                    : "bg-[#0F172A]/40 border-transparent text-slate-400 hover:text-white hover:bg-slate-800/40"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <IconComponent className={`w-3.5 h-3.5 ${item.color}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                <span className="text-[9.5px] font-mono text-slate-500 font-normal">
                  {tCount} tokens
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* BEFORE AFTER LINGUISTIC DUEL (DIFF MODULE) */}
      {issues.length > 0 && activeOutputMode === "optimize" && (
        <div className="space-y-2 border-b border-slate-800/70 pb-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 font-mono flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              Linguistic Pruned Highlights (Looming Typos & Verbosity)
            </span>
            <button
              onClick={() => setShowDiff(!showDiff)}
              className="text-[10px] text-brand hover:underline font-mono"
            >
              {showDiff ? "[Hide Highlights]" : "[Show Highlights]"}
            </button>
          </div>
          
          {showDiff && (
            <div className="space-y-2">
              {renderInteractiveDiffOriginal()}
              <p className="text-[10px] text-[#64748B] italic">
                * Strikethrough terms in red represent conversational noise, redundancy, or spelling typos compiled away automatically.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Dynamic Enhancer Controls panel */}
      <div className="bg-[#0F172A]/40 border border-slate-800 rounded-xl p-4 space-y-3.5">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
          <Sliders className="w-3.5 h-3.5 text-brand" />
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#94A3B8] font-mono">
            Compensation Controls (Enhance Missing Qualities)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Output Format Style Selector ("jt format" vs Markdown) */}
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
              <Braces className="w-3 h-3 text-brand" /> Layout Style Selector (jt format)
            </label>
            <div className="grid grid-cols-2 gap-1.5 bg-[#0F172A] border border-slate-800 p-1 rounded-lg">
              <button
                onClick={() => setOutputStyle("xml")}
                className={`py-1.5 px-2 rounded text-[11px] font-bold text-center transition cursor-pointer ${
                  outputStyle === "xml" 
                    ? "bg-brand text-slate-950 font-black" 
                    : "text-slate-400 hover:text-white"
                }`}
                title="Use hierarchical XML envelopes (<role>, <task>) recommended for Claude prompt caching"
              >
                XML Tags (jt format)
              </button>
              <button
                onClick={() => setOutputStyle("structured")}
                className={`py-1.5 px-2 rounded text-[11px] font-bold text-center transition cursor-pointer ${
                  outputStyle === "structured" 
                    ? "bg-brand text-slate-950 font-black" 
                    : "text-slate-400 hover:text-white"
                }`}
                title="Use human-friendly standardized markdown structures"
              >
                Standard Markdown
              </button>
            </div>
          </div>

          {/* Clarity & Constraints Modifier switches */}
          {activeOutputMode === "reconstruct" ? (
            <div className="bg-[#0F172A] border border-slate-800 p-3.5 rounded-xl flex flex-col justify-center space-y-1.5 shadow-inner">
              <span className="text-[10.5px] font-bold text-emerald-400 uppercase font-mono tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Reconstruction Active
              </span>
              <p className="text-[10px] text-[#94A3B8] leading-relaxed font-mono">
                Clarity multipliers, role optimization, missing contextual elements, and strict command-following criteria are auto-integrated in the 6-Phase process.
              </p>
            </div>
          ) : activeOutputMode === "chat" ? (
            <div className="bg-[#0F172A] border border-slate-800 p-3.5 rounded-xl flex flex-col justify-center space-y-1.5 shadow-inner">
              <span className="text-[10.5px] font-bold text-cyan-400 uppercase font-mono tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 animate-pulse text-cyan-400" /> Dialogue Memory Distiller Active
              </span>
              <p className="text-[10px] text-[#94A3B8] leading-relaxed font-mono">
                Raw transcript histories are distilled into system preferences, active constraints, and user decision vectors inside an ultra-dense markdown memory.
              </p>
            </div>
          ) : activeOutputMode === "agent" ? (
            <div className="bg-[#0F172A] border border-slate-800 p-3.5 rounded-xl flex flex-col justify-center space-y-1.5 shadow-inner">
              <span className="text-[10.5px] font-bold text-emerald-500 uppercase font-mono tracking-wider flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 animate-pulse text-emerald-500" /> Agent System Optimizer Active
              </span>
              <p className="text-[10px] text-[#94A3B8] leading-relaxed font-mono">
                Overlapping directives and complex system guidelines are unified. Multi-tool descriptions are compressed into a compact JSON schema metadata layout.
              </p>
            </div>
          ) : (
            <div className="flex flex-col justify-end space-y-2">
              
              {/* Clarity Booster */}
              <label className="flex items-center justify-between gap-3 text-[11px] font-mono text-slate-350 cursor-pointer select-none">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-emerald-400" />
                  <span>Inject Clarity Booster</span>
                </span>
                <input
                  type="checkbox"
                  checked={enableClarityBooster}
                  onChange={(e) => setEnableClarityBooster(e.target.checked)}
                  className="accent-brand cursor-pointer rounded"
                />
              </label>

              {/* Constraints Guardrail */}
              <label className="flex items-center justify-between gap-3 text-[11px] font-mono text-slate-350 cursor-pointer select-none">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3 h-3 text-amber-500" />
                  <span>Inject Constraints Guardrails</span>
                </span>
                <input
                  type="checkbox"
                  checked={enableStrictConstraints}
                  onChange={(e) => setEnableStrictConstraints(e.target.checked)}
                  className="accent-brand cursor-pointer rounded"
                />
              </label>

              {/* Token Efficiency Compression */}
              <label className="flex items-center justify-between gap-3 text-[11px] font-mono text-slate-350 cursor-pointer select-none">
                <span className="flex items-center gap-1.5">
                  <Maximize2 className="w-3 h-3 text-cyan-400" />
                  <span>Compression Optimization</span>
                </span>
                <input
                  type="checkbox"
                  checked={enableTokenEfficiency}
                  onChange={(e) => setEnableTokenEfficiency(e.target.checked)}
                  className="accent-brand cursor-pointer rounded"
                />
              </label>

            </div>
          )}
        </div>
      </div>

      {/* Raw Output Preview Textbox Area */}
      <div className="space-y-2">
        <label className="text-[10px] uppercase font-bold tracking-widest text-[#64748B] font-mono flex items-center justify-between">
          <span>Active Code Vector</span>
          <span className="text-emerald-400 text-[9px] lowercase bg-[#10B981]/10 px-1.5 py-0.5 rounded border border-[#10B981]/15 font-bold">
            {outputStyle === "xml" ? "xml tagged (jt)" : "markdown"}
          </span>
        </label>
        <textarea
          readOnly
          value={synthesizedText}
          rows={11}
          className="w-full bg-[#0F172A] border border-slate-700/80 rounded-xl p-4 text-xs font-mono text-slate-300 outline-none leading-relaxed resize-none focus:border-brand transition"
        />
      </div>

      {/* Structured Visual Grid (Interactive Display) */}
      <div className="space-y-3.5 pt-1">
        <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider font-mono block">
          Individual Object Attributes
        </span>
        <div className="space-y-2.5">
          
          {activeOutputMode === "reconstruct" ? (
            <>
              {/* Intent and Mindstate Detection Card */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-3.5 hover:border-brand/20 transition">
                <span className="text-[9px] uppercase font-mono font-black text-brand tracking-widest leading-none block">Cognition Detection Card (Phases 1 & 2)</span>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[9px] text-[#64748B] uppercase font-mono block">Input Pattern</span>
                    <span className="text-xs font-bold text-slate-200">
                      {analysis?.computedModes?.reconstruct?.reconstruction?.isHumanWritten !== false ? "👤 Human Written / Loose Cue" : "🤖 Partially Structured Source"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-[#64748B] uppercase font-mono block">Categorized Domain</span>
                    <span className="text-xs font-bold text-slate-200">
                      🏷️ {analysis?.computedModes?.reconstruct?.reconstruction?.intent?.domain || "General Strategy & Support"}
                    </span>
                  </div>
                </div>
                <div>
                  <span className="text-[9px] text-[#64748B] uppercase font-mono block">Primary Goal Extracted</span>
                  <p className="text-xs text-slate-100 italic leading-relaxed mt-1">"{analysis?.computedModes?.reconstruct?.reconstruction?.intent?.primaryGoal || "Construct high-performance system directives"}"</p>
                </div>
              </div>

              {/* ROLE Block */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-3 hover:border-brand/20 transition">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] uppercase font-mono font-black text-brand tracking-widest leading-none block">Expert Persona Role (Phase 5)</span>
                  <span className="text-[9px] text-brand font-mono font-semibold">Interactive Selector</span>
                </div>
                
                {/* Preset Chips */}
                <div className="space-y-1.5">
                  <span className="text-[8px] text-slate-400 font-mono block uppercase">Select Role Model Preset:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {DOMAIN_PRESETS[analysis?.computedModes?.reconstruct?.reconstruction?.intent?.domain || "General Strategy & Support"]?.roles.map((rPreset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedRole(rPreset.value)}
                        className={`text-[10px] font-mono px-2.5 py-1 rounded border transition text-left ${
                          selectedRole === rPreset.value
                            ? "bg-brand/20 border-brand text-brand font-semibold"
                            : "bg-[#0F172A] border-slate-800 text-slate-400 hover:bg-[#0F172A]/80 hover:text-white"
                        }`}
                        title={rPreset.desc}
                      >
                        {rPreset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Textarea Editor */}
                <div className="space-y-1">
                  <textarea
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    rows={2}
                    className="w-full bg-[#0F172A] border border-slate-700/80 hover:border-brand focus:border-brand rounded-xl p-2.5 text-xs font-mono text-slate-200 outline-none transition"
                    placeholder="Enter custom persona role..."
                  />
                </div>
              </div>

              {/* OBJECTIVE Block */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-3 hover:border-brand/20 transition">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] uppercase font-mono font-black text-brand tracking-widest leading-none block">Objective Statement (Phase 5)</span>
                  <span className="text-[9px] text-brand font-mono font-semibold">Interactive Selector</span>
                </div>
                
                {/* Preset Chips */}
                <div className="space-y-1.5">
                  <span className="text-[8px] text-slate-400 font-mono block uppercase">Select Objective Template:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {DOMAIN_PRESETS[analysis?.computedModes?.reconstruct?.reconstruction?.intent?.domain || "General Strategy & Support"]?.objectives.map((oPreset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedObjective(oPreset.value)}
                        className={`text-[10px] font-mono px-2.5 py-1 rounded border transition text-left ${
                          selectedObjective === oPreset.value
                            ? "bg-brand/20 border-brand text-brand font-semibold"
                            : "bg-[#0F172A] border-slate-800 text-slate-400 hover:bg-[#0F172A]/80 hover:text-white"
                        }`}
                        title={oPreset.desc}
                      >
                        {oPreset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Textarea Editor */}
                <div className="space-y-1">
                  <textarea
                    value={selectedObjective}
                    onChange={(e) => setSelectedObjective(e.target.value)}
                    rows={3}
                    className="w-full bg-[#0F172A] border border-slate-700/80 hover:border-brand focus:border-brand rounded-xl p-2.5 text-xs font-mono text-slate-200 outline-none transition"
                    placeholder="Enter custom objective statement..."
                  />
                </div>
              </div>

              {/* GENERAL CONTEXT Block */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-3 hover:border-brand/20 transition">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] uppercase font-mono font-black text-brand tracking-widest leading-none block">System Context Parameter (Phase 5)</span>
                  <span className="text-[9px] text-brand font-mono font-semibold">Interactive Selector</span>
                </div>
                
                {/* Preset Chips */}
                <div className="space-y-1.5">
                  <span className="text-[8px] text-slate-400 font-mono block uppercase">Select Workspace Context Stage:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {DOMAIN_PRESETS[analysis?.computedModes?.reconstruct?.reconstruction?.intent?.domain || "General Strategy & Support"]?.contexts.map((cPreset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedContext(cPreset.value)}
                        className={`text-[10px] font-mono px-2.5 py-1 rounded border transition text-left ${
                          selectedContext === cPreset.value
                            ? "bg-brand/20 border-brand text-brand font-semibold"
                            : "bg-[#0F172A] border-slate-800 text-slate-400 hover:bg-[#0F172A]/80 hover:text-white"
                        }`}
                        title={cPreset.desc}
                      >
                        {cPreset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Textarea Editor */}
                <div className="space-y-1">
                  <textarea
                    value={selectedContext}
                    onChange={(e) => setSelectedContext(e.target.value)}
                    rows={3}
                    className="w-full bg-[#0F172A] border border-slate-700/80 hover:border-brand focus:border-brand rounded-xl p-2.5 text-xs font-mono text-slate-200 outline-none transition"
                    placeholder="Enter custom workspace context..."
                  />
                </div>
              </div>

              {/* RECOVERED CONTEXT Block */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-2 hover:border-brand/20 transition">
                <span className="text-[9px] uppercase font-mono font-black text-brand tracking-widest leading-none block">Recovered Expert Context (Phase 3)</span>
                <ul className="space-y-1.5 pl-1">
                  {(analysis?.computedModes?.reconstruct?.reconstruction?.recoveredContext || []).map((c: string, idx: number) => (
                    <li key={idx} className="text-xs text-slate-200 font-mono leading-relaxed flex items-start gap-2">
                      <span className="text-emerald-400 font-bold mt-0.5">✓</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* EXTRACTED REQUIREMENTS Block */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-2 hover:border-brand/20 transition">
                <span className="text-[9px] uppercase font-mono font-black text-brand tracking-widest leading-none block">Extracted Requirements (Phase 4)</span>
                <ul className="space-y-1.5 pl-1">
                  {(analysis?.computedModes?.reconstruct?.reconstruction?.extractedRequirements || []).map((req: string, idx: number) => (
                    <li key={idx} className="text-xs text-slate-200 font-mono leading-relaxed flex items-start gap-2">
                      <span className="text-brand font-bold mt-0.5">•</span>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CONSTRAINTS Block */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-2 hover:border-brand/20 transition">
                <span className="text-[9px] uppercase font-mono font-black text-[#EF4444] tracking-widest leading-none block">Negative Guardrail Constraints</span>
                <ul className="space-y-1.5 pl-1">
                  {(analysis?.computedModes?.reconstruct?.reconstruction?.constraints || []).map((c: string, idx: number) => (
                    <li key={idx} className="text-xs text-rose-300 font-mono leading-relaxed flex items-start gap-2">
                      <span className="text-rose-500 font-bold mt-0.5">!</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* OUTPUT FORMAT Block */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-1 hover:border-brand/20 transition">
                <span className="text-[9px] uppercase font-mono font-black text-brand tracking-widest leading-none block">Output Format Specifications</span>
                <p className="text-xs text-slate-200 font-mono leading-relaxed">
                  {analysis?.computedModes?.reconstruct?.reconstruction?.outputFormat || "Structured output formatted beautifully in clean XML envelopes."}
                </p>
              </div>

              {/* SUCCESS CRITERIA Block */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-1 hover:border-brand/20 transition">
                <span className="text-[9px] uppercase font-mono font-black text-brand tracking-widest leading-none block">Success Criteria Metric (Phase 6)</span>
                <p className="text-xs text-slate-200 font-mono leading-relaxed">
                  {analysis?.computedModes?.reconstruct?.reconstruction?.successCriteria || "Saves downstream cost and ensures perfect obedience constraints."}
                </p>
              </div>
            </>
          ) : activeOutputMode === "chat" ? (
            <>
              {/* Chat Memory Card 1: Preferences */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-2 hover:border-[#22D3EE]/20 transition">
                <span className="text-[9px] uppercase font-mono font-black text-[#22D3EE] tracking-widest leading-none block">Extracted Client Preferences & Objectives</span>
                <ul className="space-y-1.5 pl-1">
                  {(analysis?.computedModes?.chat?.preferences || ["Direct communication language style preference", "Strict XML tag encapsulation constraint", "Clean dark visual layout styling controls"]).map((pref: string, idx: number) => (
                    <li key={idx} className="text-xs text-slate-200 font-mono leading-relaxed flex items-start gap-2">
                      <span className="text-[#22D3EE] font-bold">•</span>
                      <span>{pref}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Chat Memory Card 2: Decisions */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-2 hover:border-[#22D3EE]/20 transition">
                <span className="text-[9px] uppercase font-mono font-black text-cyan-400 tracking-widest leading-none block">Extracted Operational Decisions Log</span>
                <ul className="space-y-1.5 pl-1">
                  {(analysis?.computedModes?.chat?.decisions || ["Use cloud-hosted Firestore and Firebase Authentication", "Refactor UI state precomputation", "Standardize Lucide icons assembly line"]).map((dec: string, idx: number) => (
                    <li key={idx} className="text-xs text-slate-200 font-mono leading-relaxed flex items-start gap-2">
                      <span className="text-emerald-400 font-semibold">✓</span>
                      <span>{dec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : activeOutputMode === "agent" ? (
            <>
              {/* Agent System Card 1: Rule Reduction Stats */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-2 hover:border-emerald-500/20 transition">
                <span className="text-[9px] uppercase font-mono font-black text-[#10B981] tracking-widest leading-none block">Rule Overhaul Statistics</span>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div>
                    <span className="text-[9px] text-[#64748B] uppercase font-mono block">Initial Directives</span>
                    <span className="text-sm font-bold text-slate-300 font-mono">
                      {analysis?.computedModes?.agent?.rulesBefore || 12} rules
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-[#64748B] uppercase font-mono block">Consolidated Directives</span>
                    <span className="text-sm font-bold text-slate-300 font-mono">
                      {analysis?.computedModes?.agent?.rulesAfter || 5} rules
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 italic font-mono">
                  Pruning Ratio Index: <strong className="text-emerald-400">{analysis?.computedModes?.agent?.agentEfficiencyScore || 65}%</strong> reduction achieved on rules.
                </p>
              </div>

              {/* Agent System Card 2: Rules breakdown */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-2 hover:border-[#10B981]/20 transition">
                <span className="text-[9px] uppercase font-mono font-black text-emerald-400 tracking-widest leading-none block">Directives Compression Log</span>
                <p className="text-xs text-slate-350 leading-relaxed font-mono">
                  The compilation engines detected over-specified, dualistic, and redundant procedural clauses. Negative guardrails are aligned and nested in standard tags.
                </p>
              </div>
            </>
          ) : (
            <>
              {/* ROLE Block */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-1 hover:border-brand/20 transition">
                <span className="text-[9px] uppercase font-mono font-black text-brand tracking-widest leading-none block">Role Parameter</span>
                <p className="text-xs font-bold text-white font-mono leading-relaxed">{role}</p>
              </div>

              {/* TASK Block */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-1 hover:border-brand/20 transition">
                <span className="text-[9px] uppercase font-mono font-black text-brand tracking-widest leading-none block">Task Parameter</span>
                <p className="text-xs text-slate-100 font-mono leading-relaxed">{task}</p>
              </div>

              {/* REQUIREMENTS Block */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-2 hover:border-brand/20 transition">
                <span className="text-[9px] uppercase font-mono font-black text-brand tracking-widest leading-none block">Constraints & Requirements Array ({requirements.length})</span>
                <ul className="space-y-1.5 pl-1">
                  {requirements.map((req, idx) => (
                    <li key={idx} className="text-xs text-slate-200 font-mono leading-relaxed flex items-start gap-2">
                      <span className="text-brand font-bold mt-0.5">•</span>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* OUTPUT FORMAT Block */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-1 hover:border-brand/20 transition">
                <span className="text-[9px] uppercase font-mono font-black text-brand tracking-widest leading-none block">Output Format Specifications</span>
                <p className="text-xs text-slate-200 font-mono leading-relaxed">{outputFormat}</p>
              </div>

              {/* EXPECTED RESULT Block */}
              <div className="bg-[#0F172A]/50 border border-slate-800/80 rounded-xl p-4.5 space-y-1 hover:border-brand/20 transition">
                <span className="text-[9px] uppercase font-mono font-black text-brand tracking-widest leading-none block">Target Expected Outcome</span>
                <p className="text-xs text-slate-200 font-mono leading-relaxed">{expectedResult}</p>
              </div>
            </>
          )}

        </div>
      </div>

    </div>
  );
}
