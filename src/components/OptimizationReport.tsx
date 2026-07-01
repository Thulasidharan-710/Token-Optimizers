/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  AlertTriangle, 
  CheckCircle, 
  Info, 
  HelpCircle,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { PromptIssue } from "../types";

interface OptimizationReportProps {
  issues: PromptIssue[];
  overallScore: number;
}

export default function OptimizationReport({ issues, overallScore }: OptimizationReportProps) {
  const hasIssues = issues.length > 0;

  // Group issues by severity or type
  const sortedIssues = [...issues].sort((a, b) => {
    const sevValue = { high: 3, medium: 2, low: 1 };
    return sevValue[b.severity] - sevValue[a.severity];
  });

  return (
    <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-6 space-y-6">
      
      {/* Mini Title bar with score sync statement */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Rule-Based Telemetry Audit</h3>
          </div>
          <p className="text-[11px] text-[#94A3B8]">Automatic inspection of linguistic and structural redundancies</p>
        </div>

        <div className="text-right">
          <span className="text-[10px] uppercase font-bold text-[#94A3B8] tracking-widest block">Core Grade</span>
          <span className={`text-xl font-black ${
            overallScore >= 80 ? "text-emerald-400" : overallScore >= 50 ? "text-amber-400" : "text-rose-400"
          }`}>
            {overallScore}/100
          </span>
        </div>
      </div>

      {/* When no issues are found */}
      {!hasIssues ? (
        <div className="bg-emerald-950/20 border border-emerald-900/50 rounded-xl p-6 flex flex-col items-center justify-center text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Perfect Scoring Architecture</h4>
            <p className="text-[11px] text-slate-400 max-w-sm">
              Your prompt employs excellent task definitions, structural brackets, XML data separation context, and zero polite fillers. Ready for high-efficiency production pipelines.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex justify-between items-center text-[11px] text-[#94A3B8]">
            <span>Heuristic issues found: <strong>{issues.length}</strong></span>
            <span className="text-[10px] uppercase font-bold text-slate-500">Heuristics Engine v1.1</span>
          </div>

          <div className="space-y-2.5 max-h-[385px] overflow-y-auto pr-1">
            {sortedIssues.map((issue) => {
              const badgeColors = {
                high: "bg-rose-500/10 text-rose-400 border-rose-500/20",
                medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
                low: "bg-blue-500/10 text-blue-400 border-blue-500/20"
              };

              return (
                <div 
                  key={issue.id}
                  className="bg-[#0F172A]/40 border border-slate-800 rounded-xl p-4 space-y-2.5 hover:border-slate-700/60 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className={`w-3.5 h-3.5 flex-shrink-0 ${
                        issue.severity === "high" ? "text-rose-400" : issue.severity === "medium" ? "text-amber-400" : "text-blue-400"
                      }`} />
                      <span className="text-xs font-bold text-white leading-tight">
                        {issue.message}
                      </span>
                    </div>

                    <span className={`text-[8px] uppercase font-bold tracking-widest font-mono px-2 py-0.5 rounded border ${badgeColors[issue.severity]}`}>
                      {issue.severity}
                    </span>
                  </div>

                  <p className="text-[11px] text-[#94A3B8] leading-relaxed">
                    {issue.suggestion}
                  </p>

                  {/* Show replacement block if matches are found directly */}
                  {issue.affectedText && issue.replacementText && (
                    <div className="flex items-center gap-1.5 pt-1.5 text-[10px] font-mono border-t border-slate-800/60 mt-2 bg-[#0F172A]/50 px-2 py-1.5 rounded-lg border border-slate-850">
                      <span className="text-rose-400 line-through truncate max-w-[120px]" title={issue.affectedText}>
                        {issue.affectedText}
                      </span>
                      <ArrowRight className="w-3 h-3 text-brand flex-shrink-0" />
                      <span className="text-emerald-400 font-bold truncate max-w-[125px]" title={issue.replacementText}>
                        {issue.replacementText}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          
          <div className="bg-brand/5 border border-brand/10 p-3 rounded-xl text-[10px] text-[#94A3B8] leading-relaxed flex items-start gap-2">
            <Info className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
            <span>
              <strong>Telemetric recommendation:</strong> High Severity issues represent massive output token loops or syntax degradation in Claude. Fix them, or click the Copy button below to get the optimized structure.
            </span>
          </div>
        </div>
      )}

    </div>
  );
}
