import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  FolderHeart, 
  Trash2, 
  Play, 
  Edit3, 
  Check, 
  X, 
  Calendar, 
  Sparkles, 
  CheckCircle2, 
  Gauge, 
  Coins, 
  Filter,
  Lock,
  ArrowRight,
  ShieldAlert,
  Info
} from "lucide-react";
import { SavedPrompt, UserProfile } from "../types";

interface SavedLibraryTabProps {
  isLoggedIn: boolean;
  currentUser: UserProfile | null;
  savedPrompts: SavedPrompt[];
  onLoadPrompt: (originalText: string, engineMode: "optimize" | "reconstruct" | "context" | "chat" | "agent") => void;
  onDeletePrompt: (id: string) => void;
  onUpdatePromptTitle: (id: string, newTitle: string) => void;
  onTriggerLogin: () => void;
}

const CATEGORIES = ["All", "General", "Coding", "Writing", "Marketing", "System", "Custom"];

export default function SavedLibraryTab({
  isLoggedIn,
  currentUser,
  savedPrompts,
  onLoadPrompt,
  onDeletePrompt,
  onUpdatePromptTitle,
  onTriggerLogin
}: SavedLibraryTabProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  const handleStartEdit = (prompt: SavedPrompt) => {
    setEditingId(prompt.id);
    setEditingTitle(prompt.title);
  };

  const handleSaveEdit = (id: string) => {
    if (editingTitle.trim()) {
      onUpdatePromptTitle(id, editingTitle.trim());
    }
    setEditingId(null);
  };

  // Filter prompts
  const safeSavedPrompts = savedPrompts || [];
  const filteredPrompts = safeSavedPrompts.filter(prompt => {
    if (!prompt) return false;
    const title = prompt.title || "";
    const category = prompt.category || "";
    const originalText = prompt.originalText || "";
    const matchesSearch = 
      title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      originalText.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = activeCategory === "All" || category.toLowerCase() === activeCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  const aggregateSavedTokens = (currentUser as any)?.totalTokensSaved !== undefined 
    ? (currentUser as any).totalTokensSaved 
    : safeSavedPrompts.reduce((sum, p) => sum + (p?.savedTokens || 0), 0);

  // Locked Gate screen for Guests
  if (!isLoggedIn) {
    return (
      <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-6 sm:p-12 text-center flex flex-col items-center justify-center space-y-6 relative overflow-hidden" id="library-guest-lock">
        {/* Abstract blur background bubble */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-brand/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-brand/15 border border-brand/25 text-brand flex items-center justify-center animate-pulse">
            <Lock className="w-7 h-7" />
          </div>
          <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-brand"></span>
          </span>
        </div>

        <div className="space-y-2 max-w-md">
          <h3 className="text-lg font-black text-white tracking-tight sm:text-xl uppercase">Secure Prompt Repository Vault</h3>
          <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
            Persistent asset saving, catalog segmentation, aggregate financial scorebooks, and custom library playbooks require an operator account session.
          </p>
        </div>

        {/* Highlight Specs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg text-left pt-2 font-mono">
          <div className="p-3 bg-[#0F172A]/45 border border-slate-800 rounded-xl flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#A5CF83] mt-0.5 flex-shrink-0" />
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-white block">Persistent Records</span>
              <span className="text-[9px] text-slate-400">Save optimized templates forever across custom categorizations.</span>
            </div>
          </div>
          <div className="p-3 bg-[#0F172A]/45 border border-slate-800 rounded-xl flex items-start gap-2.5">
            <Coins className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-white block">Token Accumulator</span>
              <span className="text-[9px] text-slate-400">Aggregate total prompt size reduction metrics to check real dollars saved.</span>
            </div>
          </div>
          <div className="p-3 bg-[#0F172A]/45 border border-slate-800 rounded-xl flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-brand mt-0.5 flex-shrink-0" />
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-white block">Direct Hot-Loading</span>
              <span className="text-[9px] text-slate-400">Warm up templates back into the sandbox editor with zero copy-pasting.</span>
            </div>
          </div>
          <div className="p-3 bg-[#0F172A]/45 border border-slate-800 rounded-xl flex items-start gap-2.5">
            <Gauge className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-white block">Performance Indexes</span>
              <span className="text-[9px] text-slate-400">Evaluate prompts efficiency drift and engine compliance metrics over time.</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onTriggerLogin}
          className="bg-brand text-slate-950 font-black py-3 px-6 rounded-xl text-xs tracking-wider uppercase hover:bg-brand-hover hover:scale-[1.01] transition shadow-lg shadow-brand/10 cursor-pointer flex items-center justify-center gap-2 mt-4"
        >
          <span>Verify & Initialize Workspace Account</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="library-active-portal">
      {/* Top statistics summary bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-4.5 space-y-1">
          <span className="text-[9px] text-slate-400 uppercase font-bold font-mono tracking-wider block">Repository Size</span>
          <div className="flex items-center gap-2">
            <FolderHeart className="w-4 h-4 text-brand" />
            <span className="text-xl font-black text-white font-mono">{safeSavedPrompts.length} Prompts</span>
          </div>
        </div>

        <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-4.5 space-y-1">
          <span className="text-[9px] text-slate-400 uppercase font-bold font-mono tracking-wider block">Cumulative Token Reduction</span>
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-emerald-400" />
            <span className="text-xl font-black text-emerald-400 font-mono">-{aggregateSavedTokens}</span>
          </div>
        </div>

        <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-4.5 space-y-1">
          <span className="text-[9px] text-slate-400 uppercase font-bold font-mono tracking-wider block">Operator Identity</span>
          <div className="flex items-center gap-2 truncate">
            <div className="w-5 h-5 rounded-full bg-brand/20 text-brand flex items-center justify-center font-black text-[9px] uppercase">
              {currentUser?.fullName[0] || "O"}
            </div>
            <span className="text-[11px] font-black font-mono text-white truncate">{currentUser?.fullName}</span>
          </div>
        </div>

        <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-4.5 space-y-1">
          <span className="text-[9px] text-slate-400 uppercase font-bold font-mono tracking-wider block">Affiliation</span>
          <span className="text-[11px] font-mono text-[#94A3B8] block truncate">
            🏭 {currentUser?.organization || "Independent"}
          </span>
        </div>
      </div>

      {/* Control filters panel */}
      <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search bar */}
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search library prompts, inputs or categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#0F172A] border border-slate-700 rounded-xl py-2 pl-10 pr-4 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-brand/60 transition"
            />
          </div>

          {/* Filtering Category scroll */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0">
            <Filter className="w-3.5 h-3.5 text-slate-500 hidden sm:inline-block" />
            {CATEGORIES.map(category => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer whitespace-nowrap ${
                  activeCategory === category
                    ? "bg-brand text-slate-950 font-black shadow-md shadow-brand/10"
                    : "bg-[#0F172A] text-[#94A3B8] hover:text-white border border-slate-800"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Prompts list */}
      <div className="space-y-4">
        {filteredPrompts.length === 0 ? (
          <div className="bg-[#1E293B]/40 border border-slate-800/80 rounded-2xl p-12 text-center py-20 flex flex-col items-center justify-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-slate-800 text-slate-500 flex items-center justify-center">
              <FolderHeart className="w-5 h-5 text-slate-600" />
            </div>
            <div className="space-y-1.5 max-w-sm">
              <h4 className="text-xs uppercase font-extrabold font-mono text-slate-400 tracking-wider">No matching prompts found</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed font-mono">
                Your filter search returned zero matches. Refine search strings, try another category tab, or save elements from active outputs.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredPrompts.map((prompt) => (
              <motion.div
                layout
                key={prompt.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#1E293B] border border-[#334155] rounded-2xl p-5 hover:border-brand/35 transition space-y-4 shadow-sm"
              >
                {/* Header card row */}
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[9px] font-black px-2 py-0.5 rounded bg-brand/10 border border-brand/20 text-brand font-mono uppercase tracking-widest">
                        {prompt.category}
                      </span>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400 font-mono uppercase">
                        {prompt.engineMode === "reconstruct" ? "Rebuilt Core" : "Token Pruner"}
                      </span>
                      <span className="text-[9px] text-[#64748B] font-mono flex items-center gap-1.5">
                        <Calendar className="w-3 h-3" />
                        {new Date(prompt.timestamp).toLocaleDateString()}
                      </span>
                    </div>

                    {editingId === prompt.id ? (
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          className="flex-grow bg-[#0F172A] border border-slate-700 rounded-lg py-1 px-2.5 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-brand"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(prompt.id)}
                          className="p-1 px-2 bg-emerald-600 hover:bg-emerald-500 rounded text-xs text-slate-950 font-bold flex items-center gap-1"
                        >
                          <Check className="w-3 h-3" /> Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="p-1 px-2 bg-slate-800 hover:bg-slate-700 rounded text-xs text-slate-400"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <h4 className="text-sm font-black font-sans text-white truncate group flex items-center gap-2">
                        <span>{prompt.title}</span>
                        <button
                          type="button"
                          onClick={() => handleStartEdit(prompt)}
                          className="p-1 text-slate-500 hover:text-brand rounded transition tooltip"
                          title="Rename title of records"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                      </h4>
                    )}
                  </div>

                  {/* Actions right corner */}
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => onLoadPrompt(prompt.originalText, prompt.engineMode)}
                      className="px-3 py-1.5 bg-[#A5CF83] text-slate-950 font-black rounded-xl text-[10px] uppercase transition cursor-pointer flex items-center gap-1.5 shadow-md shadow-[#A5CF83]/5 active:scale-95"
                      title="Load this prompt configuration back into active sandbox console"
                    >
                      <Play className="w-3 h-3 fill-slate-950 stroke-none" />
                      <span>Warm Sandbox</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePrompt(prompt.id)}
                      className="p-2 text-slate-500 hover:text-rose-400 rounded-xl hover:bg-slate-800 transition"
                      title="Prune prompt from records library"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Performance stats row */}
                <div className="grid grid-cols-3 gap-3 bg-[#0F172A]/40 p-2.5 rounded-xl text-center border border-slate-800/80 font-mono">
                  <div>
                    <span className="text-[8px] text-slate-500 uppercase block">Savings Impact</span>
                    <span className="text-[11px] font-black text-emerald-400">-{prompt.savedTokens} Tokens</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-slate-500 uppercase block">Booster Score</span>
                    <span className="text-[11px] font-black text-[#A5CF83]">{prompt.qualityScore} / 100</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-slate-500 uppercase block">Character Weight</span>
                    <span className="text-[11px] font-black text-slate-350">{(prompt.originalText || "").length} Raw Bytes</span>
                  </div>
                </div>

                {/* Content collapsible preview */}
                <div className="space-y-1.5 font-mono">
                  <span className="text-[8.5px] uppercase font-bold text-slate-500 block">Prompt Original Preview:</span>
                  <p className="text-[10px] text-slate-400 italic bg-[#0F172A]/20 p-2 border border-slate-800/40 rounded-xl leading-relaxed whitespace-pre-wrap max-h-[85px] overflow-y-auto">
                    {(prompt.originalText || "").length > 250 
                      ? `${(prompt.originalText || "").substring(0, 250)}...` 
                      : (prompt.originalText || "")}
                  </p>
                </div>

              </motion.div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
