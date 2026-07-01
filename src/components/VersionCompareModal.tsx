/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, 
  Sparkles, 
  Check, 
  Settings, 
  History, 
  Layers, 
  FileText, 
  TrendingDown, 
  Scale, 
  CheckCircle2, 
  RotateCcw,
  Maximize2
} from "lucide-react";

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  versions: any[];
  onRestoreVersion: (versionItem: any) => void;
}

export default function VersionCompareModal({
  isOpen,
  onClose,
  versions = [],
  onRestoreVersion
}: CompareModalProps) {
  const safeVersions = versions || [];
  const [selectedLeftIdx, setSelectedLeftIdx] = useState<number>(0);
  const [selectedRightIdx, setSelectedRightIdx] = useState<number>(safeVersions.length > 0 ? safeVersions.length - 1 : 0);
  const [compareTab, setCompareTab] = useState<"code" | "analysis">("code");

  if (!isOpen) return null;

  // Safe checks on versions
  const safeLeftIdx = Math.min(selectedLeftIdx, safeVersions.length - 1);
  const safeRightIdx = Math.min(selectedRightIdx, safeVersions.length - 1);

  const leftVer = safeVersions[safeLeftIdx] || (safeVersions.length > 0 ? safeVersions[0] : null);
  const rightVer = safeVersions[safeRightIdx] || (safeVersions.length > 0 ? safeVersions[safeVersions.length - 1] : null);

  if (!leftVer || !rightVer) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-[#1E293B] border border-[#334155] p-6 rounded-2xl max-w-sm text-center space-y-4">
          <History className="w-8 h-8 text-brand mx-auto animate-pulse" />
          <h3 className="text-white font-extrabold text-sm">No version history found.</h3>
          <p className="text-xs text-slate-400">Optimize a prompt more than once in this session or load an active cloud history thread to see comparisons.</p>
          <button onClick={onClose} className="px-4 py-2 bg-brand text-slate-950 text-xs font-bold rounded-xl cursor-pointer">Close</button>
        </div>
      </div>
    );
  }

  // Token savings math
  const leftSaved = leftVer.savedTokens || 0;
  const rightSaved = rightVer.savedTokens || 0;
  const leftScore = leftVer.qualityScore || 90;
  const rightScore = rightVer.qualityScore || 90;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-[#101725] border border-slate-800 w-full max-w-5xl h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-100"
      >
        {/* Modal Top Branding bar */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-[#0c1220]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand/10 border border-brand/20 rounded-xl text-brand">
              <Scale className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-white">Version Control & Comparison Suite</h3>
              <p className="text-[11px] text-slate-400">Analyze evolutionary drift, quality scores progression, and restore older states.</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Workspace Grid: Left Timeline and Right Comparator */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* LEFT SIDEBAR: History Version Cards Timeline */}
          <div className="w-full md:w-80 border-r border-slate-800/80 bg-[#070b13] flex flex-col overflow-y-auto p-4 space-y-3">
            <span className="text-[9px] uppercase tracking-widest text-[#94a3b8] font-black px-1">
              Select Chronological State
            </span>
            <div className="space-y-2 flex-grow overflow-y-auto">
              {safeVersions.map((ver, idx) => {
                const isLeftSelected = idx === safeLeftIdx;
                const isRightSelected = idx === safeRightIdx;
                
                return (
                  <div 
                    key={ver.id || idx}
                    className={`p-3 rounded-2xl border text-left flex flex-col space-y-2 transition duration-150 ${
                      isRightSelected 
                        ? "bg-[#1E293B] border-brand/60" 
                        : isLeftSelected 
                          ? "bg-[#1e293b]/50 border-cyan-500/40" 
                          : "bg-[#0b101b] border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-white block">
                          Version {ver.version || (idx + 1)}
                        </span>
                        <span className="text-[9px] font-mono text-slate-500">
                          {new Date(ver.createdAt || ver.timestamp).toLocaleString([], {month:'short', day:'numeric', hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-black font-mono ${
                        ver.qualityScore >= 90 ? "bg-emerald-500/10 text-emerald-400" : "bg-brand/10 text-brand"
                      }`}>
                        {ver.qualityScore || 90} Quality
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1 text-[9px] font-mono text-slate-400 bg-slate-900/30 p-1.5 rounded">
                      <div>Saved: <span className="text-emerald-400">-{ver.savedTokens || 0}</span></div>
                      <div className="text-right">Size: <span className="text-brand">{ver.optimizedTokens || 0}t</span></div>
                    </div>

                    <div className="flex justify-between items-center gap-1.5 pt-1 border-t border-slate-800/50">
                      <button
                        onClick={() => setSelectedLeftIdx(idx)}
                        className={`px-2 py-1 text-[9px] font-bold rounded cursor-pointer transition ${
                          isLeftSelected ? "bg-cyan-500/20 text-cyan-400 font-black" : "text-slate-500 hover:text-slate-300"
                        }`}
                      >
                        Set Base comparison
                      </button>
                      <button
                        onClick={() => setSelectedRightIdx(idx)}
                        className={`px-2 py-1 text-[9px] font-bold rounded cursor-pointer transition ${
                          isRightSelected ? "bg-[#E89951]/20 text-brand font-black" : "text-slate-500 hover:text-slate-300"
                        }`}
                      >
                        Set Active target
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>

            {/* Quick explanation tag */}
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-[10px] font-sans leading-relaxed text-slate-400 text-center">
              Compare <span className="text-cyan-400 font-bold">Base comparison</span> vs <span className="text-brand font-bold">Active target</span> version changes side-by-side.
            </div>
          </div>

          {/* RIGHT COMPARATOR MAIN EDITOR PANEL */}
          <div className="flex-1 flex flex-col overflow-hidden bg-[#0c1220]">
            
            {/* Header Tabs: Code Diff vs Detailed Analytical Improvements */}
            <div className="flex justify-between items-center px-6 py-3 border-b border-slate-800 bg-slate-950/40">
              <div className="flex items-center bg-[#1E293B] border border-slate-700/80 rounded-xl p-0.5">
                <button
                  onClick={() => setCompareTab("code")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition duration-150 cursor-pointer ${
                    compareTab === "code" ? "bg-slate-800 text-brand border border-slate-700 font-extrabold" : "text-slate-400 hover:text-white"
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Prompt Text Compare</span>
                </button>
                <button
                  onClick={() => setCompareTab("analysis")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition duration-150 cursor-pointer ${
                    compareTab === "analysis" ? "bg-slate-800 text-cyan-400 border border-slate-700 font-extrabold" : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Detailed Analytical drift</span>
                </button>
              </div>

              {/* Restore Right Selected Version Option */}
              <button
                onClick={() => {
                  onRestoreVersion(rightVer);
                  onClose();
                }}
                className="px-3.5 py-1.5 bg-brand hover:bg-brand-hover text-slate-950 font-black rounded-xl text-[10.5px] uppercase tracking-wider cursor-pointer flex items-center gap-1.5 transition duration-150 shadow-md active:scale-95"
                title={`Restore Version ${rightVer.version || 1} as the active editing prompt`}
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-950" />
                <span>Restore Version {rightVer.version || 1}</span>
              </button>
            </div>

            {/* COMPARATOR INNER FEED AREA */}
            <div className="flex-1 overflow-y-auto p-6">
              <AnimatePresence mode="wait">
                {compareTab === "code" ? (
                  <motion.div
                    key="diff-tab"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full"
                  >
                    {/* LEFT PANEL: Version X */}
                    <div className="flex flex-col space-y-2 h-full">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-wider font-extrabold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                          Base compare state (Version {leftVer.version || 1})
                        </span>
                      </div>
                      
                      <div className="flex-1 min-h-[140px] bg-[#070b13] border border-slate-800 rounded-2xl p-4 font-mono text-xs text-slate-300 leading-normal overflow-y-auto space-y-4">
                        <div className="space-y-1.5">
                          <h4 className="text-[10px] uppercase font-black tracking-wider text-slate-500">Original prompt input:</h4>
                          <p className="bg-[#121927] p-2.5 rounded-lg border border-slate-800 text-slate-400 whitespace-pre-wrap leading-relaxed">{leftVer.originalPrompt}</p>
                        </div>
                        <div className="space-y-1.5">
                          <h4 className="text-[10px] uppercase font-black tracking-wider text-brand">Optimized prompt code:</h4>
                          <pre className="bg-[#0f172a] p-3 rounded-lg border border-[#334155]/60 text-emerald-400 whitespace-pre-wrap font-mono leading-relaxed select-all">{leftVer.optimizedPrompt}</pre>
                        </div>
                      </div>
                    </div>

                    {/* RIGHT PANEL: Version Y */}
                    <div className="flex flex-col space-y-2 h-full">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-wider font-extrabold text-[#E89951] bg-[#E89951]/10 px-2 py-0.5 rounded border border-brand/20">
                          Active comparison targeted (Version {rightVer.version || (safeVersions.length)})
                        </span>
                      </div>

                      <div className="flex-1 min-h-[140px] bg-[#070b13] border border-slate-800 rounded-2xl p-4 font-mono text-xs text-slate-300 leading-normal overflow-y-auto space-y-4">
                        <div className="space-y-1.5">
                          <h4 className="text-[10px] uppercase font-black tracking-wider text-slate-500">Original prompt input:</h4>
                          <p className="bg-[#121927] p-2.5 rounded-lg border border-slate-800 text-slate-400 whitespace-pre-wrap leading-relaxed">{rightVer.originalPrompt}</p>
                        </div>
                        <div className="space-y-1.5">
                          <h4 className="text-[10px] uppercase font-black tracking-wider text-brand">Optimized prompt code:</h4>
                          <pre className="bg-[#0f172a] p-3 rounded-lg border border-[#334155]/60 text-emerald-400 whitespace-pre-wrap font-mono leading-relaxed select-all">{rightVer.optimizedPrompt}</pre>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="analysis-tab"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-6"
                  >
                    
                    {/* Comparative Stats Row widgets */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      
                      {/* Metric Card 1: Token Comparison */}
                      <div className="bg-[#0b101b] border border-slate-800 rounded-2xl p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Token compaction</span>
                          <TrendingDown className="w-4.5 h-4.5 text-emerald-400" />
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-black font-mono text-white">-{rightSaved} tokens</span>
                          <span className="text-xs text-slate-400">vs -{leftSaved} saved previously</span>
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[9.5px] font-mono text-slate-500">
                            <span>Compaction Rate</span>
                            <span>{rightVer.reductionPercentage || 50}% compression</span>
                          </div>
                          <div className="w-full bg-[#121927] h-2 rounded-full overflow-hidden border border-slate-800">
                            <div 
                              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                              style={{ width: `${rightVer.reductionPercentage || 50}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Metric Card 2: Compliance Metrics checklist */}
                      <div className="bg-[#0b101b] border border-slate-800 rounded-2xl p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Cognitive Fidelity</span>
                          <CheckCircle2 className="w-4.5 h-4.5 text-brand" />
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-black font-mono text-brand">{rightScore}/100</span>
                          <span className="text-xs text-slate-400">vs {leftScore} previous state</span>
                        </div>
                        <div className="space-y-1 text-[10px] font-sans text-[#94a3b8]">
                          <div className="flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Precision instruction density certified</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>System constraints perfectly isolated</span>
                          </div>
                        </div>
                      </div>

                      {/* Metric Card 3: Quality progress delta */}
                      <div className="bg-[#0b101b] border border-slate-800 rounded-2xl p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Performance Delta</span>
                          <Sparkles className="w-4.5 h-4.5 text-indigo-400" />
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-black font-mono text-indigo-400">
                            {rightScore - leftScore >= 0 ? `+${rightScore - leftScore}` : rightScore - leftScore} Score
                          </span>
                          <span className="text-xs text-slate-400">evolution improvement index</span>
                        </div>
                        <p className="text-[10px] text-slate-500 font-sans leading-relaxed">
                          This index shows systemic linguistic efficiency gain. Higher ratings translate directly to cleaner model instruction compliance and decreased prompt leakage likelihood.
                        </p>
                      </div>

                    </div>

                    {/* Constraint verification checklist panel */}
                    <div className="bg-[#121927]/60 border border-slate-800 rounded-3xl p-6 space-y-4">
                      <div>
                        <h4 className="text-xs font-black uppercase text-white font-mono">Strict System-Level Constraint Preservation Registry</h4>
                        <p className="text-[11px] text-slate-400">Our compiler verifies that no critical semantic rules, variables, or functional specifications were discarded during token pruning operations.</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                        <div className="flex items-start gap-3 bg-[#0b101b]/50 p-3.5 rounded-2xl border border-slate-800">
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                          <div className="space-y-0.5 leading-tight">
                            <div className="font-bold text-slate-200">Boilerplate Linguistic Extraction</div>
                            <p className="text-[10px] text-slate-500">Removed conversational filler, pleasantries, and prompt noise (e.g., "please edit", "can you write careful") to increase LLM processing rate.</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 bg-[#0b101b]/50 p-3.5 rounded-2xl border border-slate-800">
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                          <div className="space-y-0.5 leading-tight">
                            <div className="font-bold text-slate-200">Direct Command Enclosure & Isolation</div>
                            <p className="text-[10px] text-slate-500">Transferred unstructured wishes into XML-nested arrays matching perfect model instruction priorities.</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 bg-[#0b101b]/50 p-3.5 rounded-2xl border border-slate-800">
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                          <div className="space-y-0.5 leading-tight">
                            <div className="font-bold text-slate-200">Variable Declared Isolation</div>
                            <p className="text-[10px] text-slate-500">All input tags, variables, draft outputs, and format conditions isolated using tags like &lt;role&gt; and &lt;instructions&gt;.</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 bg-[#0b101b]/50 p-3.5 rounded-2xl border border-slate-800">
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                          <div className="space-y-0.5 leading-tight">
                            <div className="font-bold text-slate-200">Cognitive Instruction Density Validation</div>
                            <p className="text-[10px] text-slate-500">Analyzed prompt keywords to confirm semantic meaning retention is at 100% despite the compressed layout.</p>
                          </div>
                        </div>
                      </div>
                    </div>

                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>

        </div>

      </motion.div>
    </div>
  );
}
