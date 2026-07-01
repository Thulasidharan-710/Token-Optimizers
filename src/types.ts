/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ModelPricing {
  id: string;
  name: string;
  inputCostPerMillion: number;
  outputCostPerMillion: number;
  contextWindow: number;
  maxOutputTokens: number;
}

export interface PricingConfig {
  haiku: ModelPricing;
  sonnet: ModelPricing;
  opus: ModelPricing;
}

export interface ScoringWeights {
  clarity: number;
  structure: number;
  context: number;
  constraints: number;
  outputDefinition: number;
  tokenEfficiency: number;
}

export interface OptimizationRules {
  detectRepeatedInstructions: boolean;
  detectVerboseLanguage: boolean;
  detectWeakStructure: boolean;
  detectMissingElements: boolean;
}

export interface AdminSettings {
  pricing: PricingConfig;
  weights: ScoringWeights;
  rules: OptimizationRules;
}

export interface ScoreBreakdown {
  clarity: number;
  structure: number;
  context: number;
  constraints: number;
  outputDefinition: number;
  tokenEfficiency: number;
}

export interface PromptIssue {
  id: string;
  type: "redundancy" | "verbosity" | "structure" | "missing_tag" | "missing_out" | "grammar_correction" | "typo";
  severity: "low" | "medium" | "high";
  message: string;
  suggestion: string;
  // Section or snippet of text that caused this issue
  affectedText?: string;
  replacementText?: string;
}

export interface ModelRecommendation {
  modelId: string;
  modelName: string;
  reasoning: string;
  estimatedSavings: number;
  provider?: string;
  confidenceScore?: number;
  reasonBullets?: string[];
  estimatedCost?: string;
  estimatedSpeed?: string;
  alternatives?: string[];
  complexityScore?: number;
  reasoningScore?: number;
  contextScore?: number;
  codingScore?: number;
  agentScore?: number;
  overallScore?: number;
}

export interface AnalysisResult {
  id: string;
  title: string;
  timestamp: string;
  category: string;
  
  // Input characteristics
  rawText: string;
  charCount: number;
  wordCount: number;
  sentenceCount: number;
  paragraphCount: number;
  
  // Token estimations
  estimatedInputTokens: number;
  estimatedOutputTokens: number; // Based on expected output length settings
  totalTokens: number;
  outputSizePreference: "small" | "medium" | "large" | "very_large";

  // Score
  overallScore: number;
  breakdown: ScoreBreakdown;

  // Issues found & optimization details
  issues: PromptIssue[];
  optimizedText: string;
  optimizedInputTokens: number;
  optimizedOutputTokens: number;
  
  // Costs before & after (per model)
  costsBefore: {
    haiku: number;
    sonnet: number;
    opus: number;
  };
  costsAfter: {
    haiku: number;
    sonnet: number;
    opus: number;
  };
  
  modelRecommendation: ModelRecommendation;
  reconstruction?: ReconstructedPromptResult;
}

export interface ReconstructedPromptResult {
  reconstructedFull: string;
  reconstructedXml: string;
  isHumanWritten: boolean;
  intent: {
    primaryGoal: string;
    secondaryGoals: string[];
    domain: string;
    userObjective: string;
  };
  recoveredContext: string[];
  extractedRequirements: string[];
  role: string;
  objective: string;
  context: string;
  constraints: string[];
  successCriteria: string;
  outputFormat: string;
}

export interface PopularCategory {
  name: string;
  count: number;
}

export interface AnalyticsSummary {
  totalAnalyzed: number;
  averageScore: number;
  totalTokensBefore: number;
  totalTokensAfter: number;
  estimatedSavingsCost: number;
  categoryStats: PopularCategory[];
}

export interface UserProfile {
  email: string;
  fullName: string;
  avatarUrl?: string;
  createdAt: string;
  organization?: string;
}

export interface SavedPrompt {
  id: string;
  userId: string;
  title: string;
  originalText: string;
  optimizedText: string;
  savedTokens: number;
  qualityScore: number;
  category: string;
  timestamp: string;
  engineMode: "optimize" | "reconstruct" | "context" | "chat" | "agent";
}

