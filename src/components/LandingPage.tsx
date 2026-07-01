import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Zap, 
  Coins, 
  Cpu, 
  Sparkles, 
  CheckCircle2, 
  HelpCircle, 
  ArrowRight, 
  Star, 
  FileCode, 
  PlusCircle, 
  Flame, 
  TrendingDown, 
  Calculator, 
  ArrowUpRight,
  ShieldCheck, 
  Layers,
  ChevronDown,
  Check,
  Play,
  Github,
  Linkedin,
  Twitter
} from "lucide-react";
import { analyzePromptText, DEFAULT_SETTINGS } from "../utils/analyzer";
import { AnalysisResult } from "../types";
import PricingPage from "./PricingPage";

interface LandingPageProps {
  onNavigateToLogin: () => void;
  onNavigateToSignup: () => void;
  onNavigateToDemo: () => void; // Warm sandbox guest bypass
  isUserLoggedIn?: boolean;
  onNavigateToDashboard?: () => void;
  onActivatePlan?: (planName: string) => void;
}

const FAQS = [
  {
    question: "How are tokens calculated?",
    answer: "Tokens are calculated using a heuristic character-to-token allocation mapping (generally ~4 characters per token for English text), mirroring standard Claude and GPT tokenizer models with extreme accuracy."
  },
  {
    question: "Which AI models are supported?",
    answer: "Our engine optimizes instructions for modern LLMs, including Anthropic Claude 3.5 Sonnet/Haiku, OpenAI GPT-4o, Gemini 1.5 Pro/Flash, and DeepSeek, custom-tuning syntactic structures depending on standard model behaviors."
  },
  {
    question: "Is my prompt data stored?",
    answer: "No, security is priority. All prompt analysis and lexical adjustments run in your browser sandbox on the client side. We do not store or transmit your raw prompts unless you explicitly save them into your secure account folder."
  },
  {
    question: "How accurate are prompt cost estimates?",
    answer: "We pull the latest available API pricing rates per million input/output tokens. Estimates provide high-fidelity planning feedback, within 95%+ closeness to actual provider invoices."
  },
  {
    question: "Do I need an API key to use this?",
    answer: "No API keys are required. Token Optimizer operates as an offline-first linting and reconstruction compiler box, using rule-based lexical analysis algorithms to streamline prompt efficiency."
  }
];

const TESTIMONIALS = [
  {
    name: "Alex Rivera",
    role: "Lead Prompt Engineer",
    company: "Synthetix AI",
    quote: "Our Claude API monthly bills fell from $14,000 to under $9,000 within weeks of running our system prompts through Token Optimizer AI. The structural pruner is unmatched.",
    rating: 5,
    avatar: "AR"
  },
  {
    name: "Sophie Chen",
    role: "Director of LLM Ops",
    company: "DataVibe Cloud",
    quote: "The interactive prompt optimizer transformed how we draft system prompts. Eliminating conversational filler cut 30% of latency while actually improving factual output precision.",
    rating: 5,
    avatar: "SC"
  },
  {
    name: "Marcus Thorne",
    role: "Full-Stack Dev",
    company: "WorkflowFlow",
    quote: "I used to write prompts blindly. Having clear compliance feedback, token cost estimators, and immediate pruner options makes this a staple tool in our LLM workflow.",
    rating: 5,
    avatar: "MT"
  }
];

export default function LandingPage({
  onNavigateToLogin,
  onNavigateToSignup,
  onNavigateToDemo,
  isUserLoggedIn = false,
  onNavigateToDashboard,
  onActivatePlan
}: LandingPageProps) {
  const [demoPrompt, setDemoPrompt] = useState<string>(
    "Can you please write a quick JavaScript function to sort an array for me? Make absolute sure that you do it carefully. I need you to build an algorithm that handles integers. Let me give you some context: I am building a simple app. Please kindly do not overcomplicate of write lengthy commentary."
  );
  
  const [demoAnalysis, setDemoAnalysis] = useState<AnalysisResult | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    const res = analyzePromptText(demoPrompt, DEFAULT_SETTINGS);
    setDemoAnalysis(res);
  }, [demoPrompt]);

  const handleScrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const savedTokensCount = demoAnalysis 
    ? Math.max(0, demoAnalysis.estimatedInputTokens - demoAnalysis.optimizedInputTokens)
    : 0;
  
  const savedPercentAmt = demoAnalysis && demoAnalysis.estimatedInputTokens > 0
    ? Math.round((savedTokensCount / demoAnalysis.estimatedInputTokens) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-150 flex flex-col relative overflow-hidden font-sans selection:bg-brand/35 selection:text-white" id="token-optimizer-landing">
      
      {/* Background radial effects */}
      <div className="absolute top-[5%] left-[10%] w-[35rem] h-[35rem] bg-brand/5 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-[40%] right-[5%] w-[45rem] h-[45rem] bg-accent-pistachio/5 rounded-full blur-[180px] pointer-events-none" />
      
      {/* Navigation bar - Sticky with blur effect */}
      <nav className="sticky top-0 z-50 bg-[#0F172A]/85 backdrop-blur-lg border-b border-[#334155]/60 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            {/* Logo Group */}
            <div 
              onClick={() => handleScrollToId("landing-hero")} 
              className="flex items-center gap-2 cursor-pointer select-none"
            >
              <div className="w-8 h-8 rounded-xl bg-brand/10 border border-brand/35 flex items-center justify-center text-brand font-black text-xs">
                TO
              </div>
              <span className="font-sans font-black tracking-wider text-base text-white uppercase sm:text-lg">
                Token<span className="text-brand">Optimizer</span><span className="text-slate-400 font-normal"> AI</span>
              </span>
            </div>

            {/* Menu Items */}
            <div className="hidden md:flex items-center gap-7 text-xs font-mono font-bold tracking-wider uppercase text-slate-400">
              <button 
                onClick={() => handleScrollToId("landing-features")} 
                className="hover:text-brand transition cursor-pointer"
              >
                Features
              </button>
              <button 
                onClick={() => handleScrollToId("landing-how-it-works")} 
                className="hover:text-brand transition cursor-pointer"
              >
                How It Works
              </button>
              <button 
                onClick={() => handleScrollToId("landing-interactive-demo")} 
                className="hover:text-brand transition cursor-pointer"
              >
                Demo Tryout
              </button>
              <button 
                onClick={() => handleScrollToId("landing-pricing")} 
                className="hover:text-brand transition cursor-pointer"
              >
                Pricing
              </button>
              <button 
                onClick={() => handleScrollToId("landing-faq")} 
                className="hover:text-brand transition cursor-pointer"
              >
                FAQ
              </button>
            </div>

            {/* Right CTAs */}
            <div className="flex items-center gap-3">
              {isUserLoggedIn && onNavigateToDashboard ? (
                <button
                  type="button"
                  onClick={onNavigateToDashboard}
                  className="px-4 py-2 bg-brand text-slate-950 font-sans font-black rounded-xl text-xs uppercase hover:bg-brand-hover tracking-wide transition shadow-lg shadow-brand/10 cursor-pointer flex items-center gap-1 hover:scale-[1.01]"
                >
                  <span>Go To Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onNavigateToLogin}
                    className="px-3.5 py-1.5 text-xs font-mono font-bold uppercase tracking-wider text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-xl transition cursor-pointer"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={onNavigateToSignup}
                    className="px-4 py-2 bg-brand text-slate-950 font-sans font-black rounded-xl text-xs uppercase hover:bg-brand-hover tracking-wide transition shadow-lg shadow-brand/10 cursor-pointer flex items-center gap-1 hover:scale-[1.01]"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>

          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="landing-hero" className="relative pt-16 pb-20 sm:pt-24 sm:pb-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-10">
        
        {/* Animated Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand/10 border border-brand/25 text-brand rounded-full text-[10px] font-mono uppercase tracking-widest font-bold">
          <Sparkles className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: "3s" }} />
          <span>SaaS Model Token Optimization System V1.6</span>
        </div>

        {/* Headings */}
        <div className="space-y-4 max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight uppercase font-sans">
            Optimize AI Prompts. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand to-[#A5CF83]">Reduce Tokens. Save Costs.</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Analyze prompts, estimate token usage, improve prompt quality, and optimize prompts for maximum efficiency across modern AI models. Eliminate fluff and save on raw API expenses instantly.
          </p>
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          {isUserLoggedIn && onNavigateToDashboard ? (
            <button
              type="button"
              onClick={onNavigateToDashboard}
              className="w-full sm:w-auto px-8 py-4 bg-brand text-slate-950 font-black rounded-xl text-sm tracking-wider uppercase hover:bg-brand-hover hover:scale-[1.01] transition shadow-xl shadow-brand/10 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Back To Main Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onNavigateToSignup}
              className="w-full sm:w-auto px-8 py-4 bg-brand text-slate-950 font-black rounded-xl text-sm tracking-wider uppercase hover:bg-brand-hover hover:scale-[1.01] transition shadow-xl shadow-brand/10 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => handleScrollToId("landing-interactive-demo")}
            className="w-full sm:w-auto px-8 py-4 bg-[#1E293B] border border-slate-700 hover:border-brand/40 text-slate-300 hover:text-white rounded-xl text-sm font-bold tracking-wider uppercase transition cursor-pointer flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 text-[#A5CF83] fill-[#A5CF83]/20" />
            <span>View Demo Playground</span>
          </button>
        </div>

        {/* Dashboard Preview mockup */}
        <div className="pt-10 max-w-5xl mx-auto">
          <div className="bg-[#1E293B] border border-[#334155]/80 rounded-2xl p-4 sm:p-6 shadow-2xl relative overflow-hidden text-left space-y-6">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand via-[#ECB65F] to-[#A5CF83]" />
            
            {/* Header elements */}
            <div className="flex justify-between items-center pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full bg-red-500/80" />
                <div className="w-3.5 h-3.5 rounded-full bg-amber-500/80" />
                <div className="w-3.5 h-3.5 rounded-full bg-emerald-500/80" />
                <span className="text-[10px] text-slate-500 font-mono pl-2">prompt-compiler-live.io</span>
              </div>
              <span className="text-[9px] font-mono bg-[#0F172A] px-2 py-1 border border-slate-800 text-brand rounded rounded-full font-bold">
                ● COMPILED SANDBOX MODE
              </span>
            </div>

            {/* Mock Dashboard columns */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              
              {/* Prompt input card representation */}
              <div className="lg:col-span-7 bg-[#0F172A] p-4.5 rounded-xl border border-slate-800/80 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 font-mono uppercase font-bold tracking-widest block">📝 Draft System Blueprint</span>
                  <span className="text-[9px] text-slate-500 font-mono">185 Chars</span>
                </div>
                <div className="bg-[#1E293B]/40 p-4 rounded-lg font-mono text-xs text-slate-300 leading-relaxed border border-slate-900 min-h-[140px] whitespace-pre-wrap">
                  Please kindly write a structured script. Can you make sure to write it beautifully, and don't write any verbose introduction. Let me give you some background details.
                </div>
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
                  <span>Detected: 4 polite preambles</span>
                  <span className="text-amber-500">Grammar typos (dont)</span>
                </div>
              </div>

              {/* Outputs metadata metrics card */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                
                {/* Stats rows */}
                <div className="grid grid-cols-2 gap-3 font-mono">
                  <div className="bg-[#0F172A]/70 border border-slate-800/80 p-3 rounded-lg text-center space-y-0.5">
                    <span className="text-[8px] text-slate-500 uppercase block">Est. Raw Tokens</span>
                    <span className="text-base font-black text-rose-450">48</span>
                  </div>
                  <div className="bg-[#0F172A]/70 border border-slate-800/80 p-3 rounded-lg text-center space-y-0.5">
                    <span className="text-[8px] text-slate-500 uppercase block">Optimized Weight</span>
                    <span className="text-base font-black text-[#A5CF83]">29</span>
                  </div>
                </div>

                {/* Score gauge represent */}
                <div className="bg-[#0F172A] border border-slate-800/85 p-4 rounded-xl flex-1 flex flex-col justify-center space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                    <span>COMPLIANCE INDEX</span>
                    <span className="text-[#A5CF83] font-bold">94% EXCELLENT</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-amber-500 to-[#A5CF83] rounded-full" style={{ width: "94%" }} />
                  </div>
                  
                  {/* cost metrics */}
                  <div className="flex items-center justify-between border-t border-slate-800 pt-2 font-mono text-[10px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calculator className="w-3 h-3 text-brand" /> Cost per 1M Runs:
                    </span>
                    <span className="text-[#A5CF83] font-black font-semibold">$3.82 (Saved 39%)</span>
                  </div>
                </div>

              </div>

            </div>
          </div>
        </div>

      </section>

      {/* Statistics Section */}
      <section className="border-y border-slate-800/80 bg-[#1E293B]/20 relative z-10 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            
            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-black text-white font-mono tracking-tight">1M+</div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Prompts Analyzed</div>
            </div>

            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-black text-brand font-mono tracking-tight">50M+</div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Tokens Optimized</div>
            </div>

            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-black text-[#A5CF83] font-mono tracking-tight">35%</div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Average Token Savings</div>
            </div>

            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-black text-cyan-400 font-mono tracking-tight">99.9%</div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Platform Availability</div>
            </div>

          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="landing-features" className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-[11px] font-mono uppercase tracking-widest text-brand font-bold">Cutting edge capabilities</h2>
          <h3 className="text-2xl sm:text-4xl font-black text-white tracking-tight uppercase">Engineered for Premium Prompt Delivery</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Everything your product and engineering teams need to analyze, restructure, and monitor system prompt weights without losing accuracy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Card 1 */}
          <div className="bg-[#1E293B] border border-[#334155]/70 rounded-2xl p-6.5 space-y-4 hover:border-brand/40 hover:-translate-y-1.5 transition duration-300">
            <div className="w-10 h-10 rounded-xl bg-brand/10 border border-brand/20 text-brand flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <h4 className="text-lg font-bold text-white uppercase tracking-tight">Token Analysis</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Instantly estimate prompt token consumption using heuristic models aligned with Claude systems.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-[#1E293B] border border-[#334155]/70 rounded-2xl p-6.5 space-y-4 hover:border-brand/40 hover:-translate-y-1.5 transition duration-300">
            <div className="w-10 h-10 rounded-xl bg-cyan-400/10 border border-cyan-400/20 text-cyan-400 flex items-center justify-center">
              <Star className="w-5 h-5 fill-cyan-400/25" />
            </div>
            <h4 className="text-lg font-bold text-white uppercase tracking-tight">Prompt Quality Scoring</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Measure prompt effectiveness with multi-rule AI models verifying clarity, constraints, and instructions.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-[#1E293B] border border-[#334155]/70 rounded-2xl p-6.5 space-y-4 hover:border-brand/40 hover:-translate-y-1.5 transition duration-300">
            <div className="w-10 h-10 rounded-xl bg-emerald-400/10 border border-emerald-400/20 text-emerald-400 flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <h4 className="text-lg font-bold text-white uppercase tracking-tight">Cost Calculator</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Estimate usage costs before sending prompts. Forecast financial scale effects per million runs.
            </p>
          </div>

          {/* Card 4 */}
          <div className="bg-[#1E293B] border border-[#334155]/70 rounded-2xl p-6.5 space-y-4 hover:border-brand/40 hover:-translate-y-1.5 transition duration-300">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
            <h4 className="text-lg font-bold text-white uppercase tracking-tight">Optimization Engine</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Reduce token usage while preserving quality. Instantly strip verbose sentences, filler preambles, and typos.
            </p>
          </div>

          {/* Card 5 */}
          <div className="bg-[#1E293B] border border-[#334155]/70 rounded-2xl p-6.5 space-y-4 hover:border-brand/40 hover:-translate-y-1.5 transition duration-300">
            <div className="w-10 h-10 rounded-xl bg-indigo-400/10 border border-indigo-400/20 text-indigo-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h4 className="text-lg font-bold text-white uppercase tracking-tight">AI Model Comparison</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Compare prompt performance across models. Choose the most cost-effective run context for each task.
            </p>
          </div>

          {/* Card 6 */}
          <div className="bg-[#1E293B] border border-[#334155]/70 rounded-2xl p-6.5 space-y-4 hover:border-brand/40 hover:-translate-y-1.5 transition duration-300">
            <div className="w-10 h-10 rounded-xl bg-[#A5CF83]/10 border border-[#A5CF83]/20 text-[#A5CF83] flex items-center justify-center">
              <TrendingDown className="w-5 h-5" />
            </div>
            <h4 className="text-lg font-bold text-white uppercase tracking-tight">Analytics Dashboard</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Track prompt efficiency and cumulative savings trends automatically in your client-managed user workspace.
            </p>
          </div>

        </div>

      </section>

      {/* How It Works Section */}
      <section id="landing-how-it-works" className="py-20 sm:py-28 bg-[#1D283A]/10 border-y border-slate-800/60 relative z-10 space-y-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center space-y-3 max-w-2xl mx-auto mb-16">
            <h2 className="text-[11px] font-mono uppercase tracking-widest text-[#A5CF83] font-bold">Simple 4-Step Process</h2>
            <h3 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tight">How It Works</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Our automated compiling sandbox does all the core work. Follow our direct pipelines to structural efficiency.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative mt-6">
            
            {/* Step 1 */}
            <div className="space-y-4 relative bg-[#1E293B] border border-[#334155]/60 rounded-xl p-5 shadow-sm pt-7 mt-4 md:mt-0">
              <div className="absolute top-[-16px] left-5 w-8 h-8 rounded-lg bg-brand text-slate-950 font-black font-mono text-sm flex items-center justify-center shadow-lg">
                01
              </div>
              <h4 className="text-sm font-black text-white uppercase pt-1.5 font-mono">Paste Your Prompt</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Copy your system instructions, conversational blueprints, or complex queries into our responsive workspace console box.
              </p>
            </div>

            {/* Step 2 */}
            <div className="space-y-4 relative bg-[#1E293B] border border-[#334155]/60 rounded-xl p-5 shadow-sm pt-7 mt-6 md:mt-0">
              <div className="absolute top-[-16px] left-5 w-8 h-8 rounded-lg bg-orange-400 text-slate-950 font-black font-mono text-sm flex items-center justify-center shadow-lg">
                02
              </div>
              <h4 className="text-sm font-black text-white uppercase pt-1.5 font-mono">Analyze Tokens</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Our rule-based heuristic analyzers instantly highlight conversational noise, polite preambles and redundant modifiers.
              </p>
            </div>

            {/* Step 3 */}
            <div className="space-y-4 relative bg-[#1E293B] border border-[#334155]/60 rounded-xl p-5 shadow-sm pt-7 mt-6 md:mt-0">
              <div className="absolute top-[-16px] left-5 w-8 h-8 rounded-lg bg-cyan-400 text-slate-950 font-black font-mono text-sm flex items-center justify-center shadow-lg">
                03
              </div>
              <h4 className="text-sm font-black text-white uppercase pt-1.5 font-mono">Optimize Prompt</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Approve instant grammatical edits, or deploy our structured compilation engine to wrap instructions into clean XML envelopes.
              </p>
            </div>

            {/* Step 4 */}
            <div className="space-y-4 relative bg-[#1E293B] border border-[#334155]/60 rounded-xl p-5 shadow-sm pt-7 mt-6 md:mt-0">
              <div className="absolute top-[-16px] left-5 w-8 h-8 rounded-lg bg-[#A5CF83] text-slate-950 font-black font-mono text-sm flex items-center justify-center shadow-lg">
                04
              </div>
              <h4 className="text-sm font-black text-white uppercase pt-1.5 font-mono">Save Money & Results</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Copy the compressed prompt structure back to your app context. Run high-fidelity results with massive API monthly savings.
              </p>
            </div>

          </div>

          {/* Visual vector flow map mockup */}
          <div className="mt-14 p-4.5 bg-[#0F172A] border border-slate-800 rounded-xl text-center flex flex-col sm:flex-row justify-around items-center gap-4 font-mono text-[10px] text-slate-500 overflow-hidden">
            <span className="flex items-center gap-1 text-brand">📋 User Text Input <ArrowRight className="w-3 h-3 text-slate-600" /></span>
            <span className="flex items-center gap-1 text-[#E89951]">🔍 Fluff & Typography Parser <ArrowRight className="w-3 h-3 text-slate-600" /></span>
            <span className="flex items-center gap-1 text-cyan-400">🤖 XML Envelope Wrapping <ArrowRight className="w-3 h-3 text-slate-600" /></span>
            <span className="flex items-center gap-1 text-[#A5CF83]">💎 Streamlined Compiled Code</span>
          </div>

        </div>
      </section>

      {/* Interactive Demo Section */}
      <section id="landing-interactive-demo" className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-[11px] font-mono uppercase tracking-widest text-[#A5CF83] font-bold">Interactive sandbox trial</h2>
          <h3 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tight">Test Drive the Engine Live</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            See the dynamic prompt reduction happen in real-time. Type anything in the left panel to test token compression and compliance metrics instantly.
          </p>
        </div>

        {/* Dynamic Sandbox Simulator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-[#1D283A]/70 border border-[#334155]/60 p-4 sm:p-7 rounded-2xl shadow-xl">
          
          {/* Input Panel */}
          <div className="lg:col-span-6 space-y-3.5">
            <div className="flex justify-between items-center text-xs font-mono font-bold uppercase">
              <span className="text-slate-400">⚡ COMPILER TRIAL INPUT</span>
              <span className="text-brand pr-1">{(demoPrompt || "").length} Characters</span>
            </div>
            
            <textarea
              value={demoPrompt}
              onChange={(e) => setDemoPrompt(e.target.value)}
              className="w-full h-64 bg-[#0F172A] border border-slate-700 focus:border-brand/75 rounded-xl p-4 text-xs font-mono text-white placeholder-slate-500 focus:outline-none transition leading-relaxed"
              placeholder="Paste a raw, conversational prompt here..."
            />
            
            <div className="text-[10px] font-mono text-slate-500 leading-relaxed italic bg-[#0F172A]/50 p-3 rounded-lg border border-slate-800/50">
              💡 Tip: Try typing polite filler words like "please kindly do this", "can you write", or "don't fail to" to see optimization rules flag items.
            </div>
          </div>

          {/* Analysis Outputs */}
          <div className="lg:col-span-6 space-y-4 flex flex-col justify-between">
            
            <div className="text-xs font-mono font-bold uppercase text-slate-400 pb-0.5 border-b border-slate-800">
              📊 REAL-TIME OPTIMIZATION TELEMETRY
            </div>

            {/* Metrics overview */}
            <div className="grid grid-cols-3 gap-3 font-mono text-center">
              <div className="p-3 bg-[#0F172A] rounded-xl border border-slate-800 space-y-0.5">
                <span className="text-[8px] text-slate-500 uppercase block">Raw size</span>
                <span className="text-sm font-black text-rose-450">{demoAnalysis?.estimatedInputTokens || 0} Tokens</span>
              </div>
              <div className="p-3 bg-[#0F172A] rounded-xl border border-slate-800 space-y-0.5">
                <span className="text-[8px] text-slate-500 uppercase block">Pruned Size</span>
                <span className="text-sm font-black text-[#A5CF83]">{demoAnalysis?.optimizedInputTokens || 0} Tokens</span>
              </div>
              <div className="p-3 bg-[#0F172A] rounded-xl border border-slate-800 space-y-0.5">
                <span className="text-[8px] text-slate-500 uppercase block">Quality score</span>
                <span className="text-sm font-black text-brand">{demoAnalysis?.overallScore || 0}%</span>
              </div>
            </div>

            {/* Token savings feedback bar */}
            <div className="bg-[#0F172A] p-4.5 rounded-xl border border-slate-800/70 space-y-2.5">
              <div className="flex justify-between items-center text-[10px] font-mono">
                <span className="text-slate-400 font-bold block">SAVINGS POTENTIAL IMPACT</span>
                <span className="text-[#A5CF83] font-black leading-none">{savedPercentAmt}% Token Reduction!</span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden relative">
                <div className="h-full bg-gradient-to-r from-brand to-[#A5CF83] rounded-full transition-all duration-300" style={{ width: `${Math.min(100, Math.max(5, savedPercentAmt))}%` }} />
              </div>
              <div className="text-[9px] text-slate-500 font-mono flex items-center gap-1.5 justify-center border-t border-slate-800/80 pt-2 text-center">
                <Coins className="w-3.5 h-3.5 text-emerald-400" /> Save <span className="font-bold text-white">-{savedTokensCount} tokens</span> of context budget per trigger run!
              </div>
            </div>

            {/* Bullet suggestions */}
            <div className="space-y-2 font-mono text-[10px] flex-grow overflow-y-auto max-h-[140px] pr-1">
              <span className="text-[9px] uppercase font-bold text-slate-400 block pb-1">Optimization Suggestions:</span>
              {demoAnalysis && demoAnalysis.issues.length > 0 ? (
                demoAnalysis.issues.slice(0, 3).map((issue, idx) => (
                  <div key={idx} className="p-2 bg-rose-500/5 border border-rose-500/10 rounded flex items-start gap-2">
                    <span className="w-1.5 h-1.5 bg-rose-450 rounded-full mt-1.5 flex-shrink-0" />
                    <div className="space-y-0.5 leading-normal">
                      <span className="text-slate-300 font-bold">{issue.message}</span>
                      <p className="text-[9px] text-slate-500">{issue.suggestion}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 text-emerald-300 rounded flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#A5CF83]" />
                  <span>Your prompt is highly pristine! Zero fluff structures flagged. Excellent.</span>
                </div>
              )}
            </div>

            {/* Jump to dashboard CTA */}
            <button
              onClick={onNavigateToDemo}
              type="button"
              className="w-full py-3 bg-[#A5CF83] hover:bg-[#b5df93] text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5 active:scale-98 shadow-md"
            >
              <span>Unlock Advanced Reconstructor Workspace</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>

          </div>

        </div>

      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-[#1D283A]/10 border-t border-slate-800/65 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <h2 className="text-[11px] font-mono uppercase tracking-widest text-brand font-bold">Value proposition</h2>
            <h3 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tight">Why Use Token Optimizer AI?</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Achieve absolute efficiency without sacrificing prompt intelligence performance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand/10 border border-brand/20 text-brand flex items-center justify-center flex-shrink-0">
                <Coins className="w-5 h-5 text-brand" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-sm font-black text-white uppercase font-mono">Reduce API Costs</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Pruning unnecessary lexical characters directly reduces monthly invoice bills by 20% to 45% instantly of standard base rates.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-cyan-400/10 border border-cyan-400/20 text-cyan-400 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-sm font-black text-white uppercase font-mono">Improve Prompt Performance</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Models focus on instructions and structural constraints instead of tracking conversational transition fluff, bringing higher accuracy.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-400/10 border border-emerald-400/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-sm font-black text-white uppercase font-mono">Save Valuable Time</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Let automated compiler-level algorithms instantly clean up syntax errors, trailing typos, and verbose preamble filler words.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-purple-400/10 border border-purple-400/20 text-purple-400 flex items-center justify-center flex-shrink-0">
                <Cpu className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-sm font-black text-white uppercase font-mono">Better AI Outputs</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Structured variables packaged tightly in XML envelopes reduce prompt dilution, yielding much higher context tracking rates.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/25 text-amber-450 flex items-center justify-center flex-shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-sm font-black text-white uppercase font-mono">Professional Engineering</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Export robust templates using industry standard structuring patterns suited for professional and high-volume operations.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-teal-400/10 border border-teal-400/20 text-teal-400 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-sm font-black text-white uppercase font-mono">Instant Feedback</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  See character counts, token estimates, cost breakdowns, and structural compliance scores update instantly as you type.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="landing-pricing" className="relative z-10">
        <PricingPage 
          onNavigateToLogin={onNavigateToLogin}
          onNavigateToSignup={onNavigateToSignup}
          onNavigateToDemo={onNavigateToDemo}
          isLoggedIn={isUserLoggedIn}
          onActivatePlan={onActivatePlan}
        />
      </section>

      {/* Testimonials */}
      <section className="py-20 sm:py-28 bg-[#1D283A]/10 border-y border-slate-800/60 relative z-10 space-y-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center space-y-3 max-w-2xl mx-auto mb-16">
            <h2 className="text-[11px] font-mono uppercase tracking-widest text-brand font-bold">Aged Operator Evaluations</h2>
            <h3 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tight">Trust From AI Builders</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Find out how prompt engineers, AI developers, and startups improve their workflows worldwide.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((t, idx) => (
              <div key={idx} className="bg-[#1E293B] border border-[#334155]/65 rounded-2xl p-6.5 space-y-5 flex flex-col justify-between shadow-sm">
                <div className="space-y-4">
                  {/* Star ratings */}
                  <div className="flex items-center gap-1">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-[#ECB65F] fill-[#ECB65F]" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-350 italic leading-relaxed font-sans">
                    "{t.quote}"
                  </p>
                </div>
                
                <div className="flex items-center gap-3.5 pt-2.5 border-t border-slate-800/80">
                  <div className="w-9 h-9 rounded-full bg-brand/15 text-brand flex items-center justify-center font-black font-mono text-xs">
                    {t.avatar}
                  </div>
                  <div className="leading-tight">
                    <span className="text-xs font-black text-white block">{t.name}</span>
                    <span className="text-[10px] text-slate-500 font-mono block">{t.role}, <span className="text-slate-400 font-medium">{t.company}</span></span>
                  </div>
                </div>

              </div>
            ))}
          </div>

        </div>
      </section>

      {/* FAQ Section */}
      <section id="landing-faq" className="py-20 sm:py-28 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-[11px] font-mono uppercase tracking-widest text-[#A5CF83] font-bold">Frequently Asked Questions</h2>
          <h3 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tight">FAQ</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Get straightforward, objective answers about how the platform calculates and handles instructions.
          </p>
        </div>

        <div className="space-y-4 pt-4">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div 
                key={idx} 
                className="bg-[#1E293B] border border-[#334155]/60 rounded-xl overflow-hidden transition-all duration-200"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full text-left p-5 flex justify-between items-center gap-4 focus:outline-none cursor-pointer"
                >
                  <span className="text-sm font-bold text-white uppercase tracking-tight leading-normal">{faq.question}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-450 flex-shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180 text-brand" : ""}`} />
                </button>
                
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-slate-800"
                    >
                      <div className="p-5 text-xs text-slate-400 leading-relaxed font-sans font-medium">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

      </section>

      {/* Final CTA Section */}
      <section className="py-20 sm:py-28 bg-[#1D283A]/10 border-t border-slate-800/80 relative overflow-hidden z-10">
        
        {/* Glow behind */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[35rem] h-[35rem] bg-brand/5 rounded-full blur-[160px] pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 text-center space-y-8 relative">
          <h2 className="text-3xl sm:text-5xl font-black text-white leading-tight uppercase">
            Start Optimizing Your <br />
            <span className="text-gradient text-brand bg-clip-text">AI Prompts Today</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
            Reduce costs, improve efficiency, and get better AI results with professional client-side compilers. Deploy your playbooks in raw sandbox.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4.5 pt-2">
            {isUserLoggedIn && onNavigateToDashboard ? (
              <button
                onClick={onNavigateToDashboard}
                type="button"
                className="w-full sm:w-auto px-8 py-3.5 bg-brand text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider hover:bg-brand-hover hover:scale-[1.01] transition shadow-lg shadow-brand/10 cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Navigate To Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <button
                  onClick={onNavigateToSignup}
                  type="button"
                  className="w-full sm:w-auto px-8 py-3.5 bg-brand text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider hover:bg-brand-hover hover:scale-[1.01] transition shadow-lg shadow-brand/10 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={onNavigateToLogin}
                  type="button"
                  className="w-full sm:w-auto px-8 py-3.5 bg-[#1E293B] border border-slate-700 hover:border-brand/40 text-slate-350 hover:text-white rounded-xl text-xs font-bold uppercase tracking-wider transition cursor-pointer"
                >
                  Login Active Session
                </button>
              </>
            )}
          </div>
        </div>

      </section>

      {/* Footer */}
      <footer className="bg-[#0F172A] border-t border-[#334155]/50 py-12 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 pb-8 border-b border-slate-800">
            
            {/* Logo Group */}
            <div className="flex items-center gap-2 select-none">
              <div className="w-6.5 h-6.5 rounded-lg bg-brand/15 border border-brand/25 flex items-center justify-center text-brand font-black text-[10px]">
                TO
              </div>
              <span className="font-sans font-black tracking-wider text-sm text-white uppercase">
                Token<span className="text-brand">Compiler</span>
              </span>
            </div>

            {/* Menu footer lists */}
            <div className="flex flex-wrap items-center justify-center gap-6 text-[10px] uppercase font-mono font-bold tracking-wider text-slate-500">
              <button onClick={() => handleScrollToId("landing-features")} className="hover:text-brand transition cursor-pointer">Features</button>
              <button onClick={() => handleScrollToId("landing-pricing")} className="hover:text-brand transition cursor-pointer">Pricing</button>
              <button onClick={onNavigateToDemo} className="hover:text-[#A5CF83] transition cursor-pointer">Documentation</button>
              <button onClick={onNavigateToDemo} className="hover:text-slate-350 transition cursor-pointer">Privacy Policy</button>
              <button onClick={onNavigateToDemo} className="hover:text-slate-350 transition cursor-pointer">Terms of Service</button>
            </div>

            {/* Social icons */}
            <div className="flex items-center gap-4 text-slate-500">
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-brand transition">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-[#A5CF83] transition">
                <Github className="w-4 h-4" />
              </a>
              <a href="https://x.com" target="_blank" rel="noreferrer" className="hover:text-brand transition">
                <Twitter className="w-4 h-4" />
              </a>
            </div>

          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left text-[10px] font-mono text-slate-550">
            <span>© 2026 Token Optimizer AI. All rights reserved.</span>
            <span className="flex items-center gap-1.5 justify-center">
              <ShieldCheck className="w-3.5 h-3.5 text-brand" /> Client Sandbox Isolated Processing Architecture
            </span>
          </div>

        </div>
      </footer>

    </div>
  );
}
