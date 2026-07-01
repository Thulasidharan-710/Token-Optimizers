/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Check, 
  HelpCircle, 
  Calculator, 
  TrendingDown, 
  Cpu, 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Layers, 
  Coins, 
  CheckCircle2, 
  PlusCircle, 
  Play, 
  Info, 
  ArrowUpRight,
  TrendingUp,
  User,
  Users,
  Building,
  Zap,
  DollarSign,
  ChevronDown,
  BarChart4,
  Globe,
  CreditCard,
  Smartphone
} from "lucide-react";
import { UserPreferencesManager } from "../services/pricing/UserCurrencyPreferences";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from "recharts";

interface PricingPageProps {
  onNavigateToLogin: () => void;
  onNavigateToSignup: () => void;
  onNavigateToDemo: () => void;
  isLoggedIn?: boolean;
  onActivatePlan?: (planName: string) => void;
}

export default function PricingPage({
  onNavigateToLogin,
  onNavigateToSignup,
  onNavigateToDemo,
  isLoggedIn = false,
  onActivatePlan
}: PricingPageProps) {
  // Calculator States
  const [promptCount, setPromptCount] = useState<number>(200000); // monthly prompt count
  const [avgPromptSize, setAvgPromptSize] = useState<number>(2000); // avg size in tokens
  const [targetModel, setTargetModel] = useState<string>("claude-sonnet");
  const [optLevel, setOptLevel] = useState<"basic" | "advanced" | "enterprise">("advanced");

  // Subscription and faq states
  const [isAnnual, setIsAnnual] = useState<boolean>(true);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Checkout & Billing State Machine
  interface CheckoutPlan {
    id: string;
    name: string;
    priceUSD: string;
    priceINR: string;
    period: string;
  }

  const [checkoutPlan, setCheckoutPlan] = useState<CheckoutPlan | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<"detecting" | "gateway" | "processing" | "success">("detecting");
  const [detectedCountry, setDetectedCountry] = useState<string>("IN");
  const [detectedCurrency, setDetectedCurrency] = useState<string>("INR");
  const [detectionSource, setDetectionSource] = useState<string>("IP Geolocation");
  
  // Controls
  const [indiaGatewayOption, setIndiaGatewayOption] = useState<"upi" | "card" | "netbanking">("upi");
  const [upiId, setUpiId] = useState<string>("billing@okaxis");
  const [cardHolder, setCardHolder] = useState<string>("");
  const [cardNumber, setCardNumber] = useState<string>("");
  const [cardExpiry, setCardExpiry] = useState<string>("");
  const [cardCvc, setCardCvc] = useState<string>("");
  const [netbankSelected, setNetbankSelected] = useState<string>("HDFC");
  const [paymentProcessing, setPaymentProcessing] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string>("");
  const [processingStateLine, setProcessingStateLine] = useState<string>("Initializing secure handshake...");
  const [generatedTxnId, setGeneratedTxnId] = useState<string>("");

  const handleStartCheckout = (planName: string, priceINR: string, priceUSD: string) => {
    const periodStr = isAnnual ? "year" : "month";
    setCheckoutPlan({
      id: planName.toLowerCase().replace(/\s+/g, "-"),
      name: planName,
      priceINR,
      priceUSD,
      period: periodStr
    });
    setCheckoutStep("detecting");
    setValidationError("");
    setUpiId("billing@okaxis");
    setCardHolder("");
    setCardNumber("");
    setCardExpiry("");
    setCardCvc("");
    
    // Simulate Location Detection and allow manual overrides in Step 2 Modal
    setTimeout(async () => {
      try {
        const loc = await UserPreferencesManager.resolveActiveLocation();
        setDetectedCountry(loc.countryCode || "IN");
        setDetectedCurrency(loc.currency || "INR");
        setDetectionSource(loc.detectionSource || "Locale Registry");
      } catch (err) {
        setDetectedCountry("IN");
        setDetectedCurrency("INR");
        setDetectionSource("GPS Fallback");
      }
      setCheckoutStep("gateway");
    }, 1200);
  };

  useEffect(() => {
    if (checkoutStep === "processing") {
      const logs = [
        "Connecting to secure payment ledger terminal...",
        "Validating merchant gateway credentials...",
        "Verifying routing signatures and keys...",
        "Committing dynamic subscription registration...",
        "Success! Provisioning premium features."
      ];
      let idx = 0;
      const interval = setInterval(() => {
        if (idx < logs.length) {
          setProcessingStateLine(logs[idx]);
          idx++;
        } else {
          clearInterval(interval);
          setGeneratedTxnId(detectedCountry === "IN" 
            ? "pay_razor_" + Math.random().toString(36).substring(2, 10).toUpperCase()
            : "ch_stripe_" + Math.random().toString(36).substring(2, 10).toUpperCase()
          );
          setCheckoutStep("success");
        }
      }, 750);
      return () => clearInterval(interval);
    }
  }, [checkoutStep, detectedCountry]);

  const handleExecutePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    if (detectedCountry === "IN") {
      if (indiaGatewayOption === "upi" && !upiId.trim()) {
        setValidationError("Please enter a valid UPI ID (e.g., wallet@okbank)");
        return;
      }
      if (indiaGatewayOption === "card" && (!cardNumber || !cardExpiry || !cardCvc)) {
        setValidationError("Please complete all credit/debit card fields.");
        return;
      }
    } else {
      if (!cardNumber || !cardExpiry || !cardCvc) {
        setValidationError("Please fill out complete Stripe Card info to authorize billing.");
        return;
      }
    }

    setCheckoutStep("processing");
  };

  const handleConfirmActivation = () => {
    if (checkoutPlan) {
      if (onActivatePlan) {
        onActivatePlan(checkoutPlan.name);
      }
      setCheckoutPlan(null);
    }
  };

  // Model cost definitions (Input price / million tokens, Output price / million tokens)
  // We blunted this into blended rates for cleaner intuitive ROI calculations
  const MODEL_COSTS: Record<string, { name: string; pricePerMil: number; logo: string; type: string }> = {
    "claude-haiku": { name: "Claude Haiku", pricePerMil: 0.80, logo: "Anthropic", type: "Anthropic" },
    "claude-sonnet": { name: "Claude Sonnet", pricePerMil: 3.00, logo: "Anthropic", type: "Anthropic" },
    "claude-opus": { name: "Claude Opus", pricePerMil: 15.00, logo: "Anthropic", type: "Anthropic" },
    "claude-fable": { name: "Claude Fable 5", pricePerMil: 30.00, logo: "Anthropic", type: "Anthropic" },
    "gpt-4o": { name: "GPT-4o", pricePerMil: 2.50, logo: "OpenAI", type: "OpenAI" }
  };

  // Opt level rules (Percentage tokens saved)
  const OPT_LEVEL_SAVINGS = {
    basic: 0.20,      // 20% savings
    advanced: 0.35,   // 35% savings
    enterprise: 0.50  // 50% savings
  };

  const selectedModel = MODEL_COSTS[targetModel] || MODEL_COSTS["claude-sonnet"];
  const originalTokens = promptCount * avgPromptSize;
  const savingsPct = OPT_LEVEL_SAVINGS[optLevel];
  const optimizedTokens = originalTokens * (1 - savingsPct);
  const tokenSavings = originalTokens - optimizedTokens;

  const originalCost = (originalTokens * selectedModel.pricePerMil) / 1000000;
  const optimizedCost = (optimizedTokens * selectedModel.pricePerMil) / 1000000;
  
  const monthlySavings = originalCost - optimizedCost;
  const annualSavings = monthlySavings * 12;

  // Let's figure subscription price to calculate real ROI.
  const billingPrice = optLevel === "basic" ? 0 : optLevel === "advanced" ? 15 : 79;
  const roiPercentage = billingPrice === 0 
    ? 100 * (savingsPct) + 300 
    : Math.max(10, Math.round(((monthlySavings - billingPrice) / billingPrice) * 100));

  // Cumulative projection chart data
  const chartData = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const withoutOpt = Math.round(originalCost * month);
    const withOpt = Math.round(optimizedCost * month);
    const savedSum = withoutOpt - withOpt;
    return {
      name: `Mo ${month}`,
      "Without Token Optimizer ($)": withoutOpt,
      "With Token Optimizer ($)": withOpt,
      "Total Savings ($)": savedSum
    };
  });

  return (
    <div className="bg-[#0F172A] text-slate-100 min-h-screen py-1">
      
      {/* HERO SECTION */}
      <section className="text-center py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-brand/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-[300px] h-[300px] bg-emerald-500/5 rounded-full blur-[125px] pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand/10 border border-brand/20 text-brand rounded-full text-[10px] font-mono uppercase tracking-widest font-black">
          <Sparkles className="w-4 h-4 animate-spin text-[#ECB65F]" style={{ animationDuration: "3s" }} />
          <span>Frictionless Cost-Efficiency Suite</span>
        </div>

        <div className="space-y-4 max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-6xl font-sans font-black tracking-tight leading-tight text-white uppercase">
            Optimize AI Costs. <br />
            Improve Prompt Quality. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#A5CF83] via-brand to-[#ECB65F]">
              Scale Faster.
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-3xl mx-auto leading-relaxed">
            Reduce token usage, lower AI spending, optimize prompts, and improve LLM performance across OpenAI, Claude, Gemini, Mistral, and enterprise AI workflows.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={onNavigateToSignup}
            className="w-full sm:w-auto px-8 py-4 bg-brand hover:bg-brand-hover text-slate-950 font-black rounded-xl text-xs uppercase tracking-widest shadow-xl shadow-brand/10 cursor-pointer flex items-center justify-center gap-2 hover:scale-[1.01] transition duration-150 active:scale-95"
          >
            <span>Start Free</span>
            <ArrowRight className="w-4 h-4 text-slate-950" />
          </button>
          
          <button
            type="button"
            onClick={onNavigateToDemo}
            className="w-full sm:w-auto px-8 py-4 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold tracking-widest uppercase cursor-pointer flex items-center justify-center gap-2 transition hover:scale-[1.01]"
          >
            <Play className="w-3.5 h-3.5 text-[#A5CF83] fill-[#A5CF83]/20" />
            <span>View Demo</span>
          </button>
        </div>

        {/* STATISTICS BOARD */}
        <div className="pt-16 max-w-5xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            
            <div className="bg-[#1E293B]/60 border border-slate-800 rounded-2xl p-6 text-center space-y-1 hover:border-[#334155] transition duration-150">
              <span className="text-2xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-[#A5CF83] font-mono">
                35%
              </span>
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold block pt-1">
                Average Token Reduction
              </p>
            </div>

            <div className="bg-[#1E293B]/60 border border-slate-800 rounded-2xl p-6 text-center space-y-1 hover:border-[#334155] transition duration-150">
              <span className="text-2xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand to-[#ECB65F] font-mono">
                42%
              </span>
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold block pt-1">
                Average Cost Savings
              </p>
            </div>

            <div className="bg-[#1E293B]/60 border border-slate-800 rounded-2xl p-6 text-center space-y-1 hover:border-[#334155] transition duration-150">
              <span className="text-2xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400 font-mono">
                94%
              </span>
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold block pt-1">
                Model Accuracy Rate
              </p>
            </div>

            <div className="bg-[#1E293B]/60 border border-slate-800 rounded-2xl p-6 text-center space-y-1 hover:border-[#334155] transition duration-150">
              <span className="text-2xl sm:text-4xl font-extrabold text-white font-mono">
                1M+
              </span>
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold block pt-1">
                Prompts Optimized
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* LIVE SAVINGS CALCULATOR */}
      <section className="py-16 bg-[#162032]/30 border-y border-slate-800/80 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <h2 className="text-[11px] font-mono uppercase tracking-widest text-[#A5CF83] font-bold">Interactive Estimator</h2>
            <h3 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tight">Live Savings Calculator</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Drag the parameters below to compute real-time token compression, cumulative expenditure reductions, and programmatic ROI.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            
            {/* INPUT CONTROLS (7 columns) */}
            <div className="lg:col-span-7 bg-[#1E293B] border border-[#334155]/60 rounded-3xl p-6 sm:p-8 space-y-6 flex flex-col justify-between shadow-xl">
              
              <div className="space-y-6">
                
                {/* Parameter 1: Monthly Prompt Count */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                      Monthly Prompt Volume
                    </label>
                    <span className="text-xs font-mono font-black text-brand bg-slate-950/60 px-2 py-0.5 rounded border border-slate-800">
                      {promptCount.toLocaleString()} prompts
                    </span>
                  </div>
                  <input
                    type="range"
                    min="10000"
                    max="5000000"
                    step="10000"
                    value={promptCount}
                    onChange={(e) => setPromptCount(Number(e.target.value))}
                    className="w-full accent-brand h-1.5 bg-slate-950 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[9px] font-mono text-slate-500">
                    <span>10k / mo</span>
                    <span>1.5M / mo</span>
                    <span>5M / mo</span>
                  </div>
                </div>

                {/* Parameter 2: Average Prompt Size */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                      Average Prompt payload Size
                    </label>
                    <span className="text-xs font-mono font-black text-[#A5CF83] bg-slate-950/60 px-2 py-0.5 rounded border border-slate-800">
                      {avgPromptSize.toLocaleString()} tokens
                    </span>
                  </div>
                  <input
                    type="range"
                    min="200"
                    max="10000"
                    step="100"
                    value={avgPromptSize}
                    onChange={(e) => setAvgPromptSize(Number(e.target.value))}
                    className="w-full accent-[#A5CF83] h-1.5 bg-slate-950 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[9px] font-mono text-slate-500">
                    <span>200 tokens (Short Card)</span>
                    <span>5,000 (Complex Rules)</span>
                    <span>10k (Massive Context)</span>
                  </div>
                </div>

                {/* Parameter 3: Target Model */}
                <div className="space-y-3">
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 block">
                    Target LLM Provider / Model
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {Object.entries(MODEL_COSTS).map(([key, config]) => (
                      <button
                        key={key}
                        onClick={() => setTargetModel(key)}
                        className={`p-3 rounded-xl border text-center transition flex flex-col justify-center items-center gap-1 cursor-pointer ${
                          targetModel === key
                            ? "bg-brand/10 border-brand text-white font-black"
                            : "bg-slate-950/40 border-slate-850 text-slate-400 hover:text-slate-200 hover:bg-slate-950/70"
                        }`}
                      >
                        <span className="text-[11px] block truncate text-center leading-none font-bold">
                          {config.name}
                        </span>
                        <span className="text-[8px] font-mono text-slate-500">
                          ${config.pricePerMil}/M
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Parameter 4: Optimization Level */}
                <div className="space-y-3 pt-2">
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 block">
                    Token Optimizer AI Level
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      onClick={() => setOptLevel("basic")}
                      className={`p-3 rounded-xl border text-left transition relative cursor-pointer ${
                        optLevel === "basic"
                          ? "bg-emerald-500/10 border-emerald-500 text-slate-100"
                          : "bg-slate-950/40 border-slate-850 text-slate-400 hover:text-slate-250"
                      }`}
                    >
                      <div className="text-[11px] font-black uppercase">Basic</div>
                      <div className="text-[9px] text-[#A5CF83] font-mono font-bold">20% Compression</div>
                      <div className="text-[8.5px] text-slate-500 leading-tight pt-1 hidden sm:block">Conversational redundancy and filler pruning.</div>
                    </button>

                    <button
                      onClick={() => setOptLevel("advanced")}
                      className={`p-3 rounded-xl border text-left transition relative cursor-pointer ${
                        optLevel === "advanced"
                          ? "bg-brand/10 border-brand text-slate-100"
                          : "bg-slate-950/40 border-slate-850 text-slate-400 hover:text-slate-250"
                      }`}
                    >
                      <div className="text-[11px] font-black uppercase flex items-center gap-1">
                        <span>Advanced</span>
                        <span className="bg-brand text-slate-950 font-black text-[7px] px-1 py-0.5 rounded">RECOMMENDED</span>
                      </div>
                      <div className="text-[9px] text-brand font-mono font-bold">35% Compression</div>
                      <div className="text-[8.5px] text-slate-500 leading-tight pt-1 hidden sm:block">Structural variables reconstruction, custom tokens enclosure.</div>
                    </button>

                    <button
                      onClick={() => setOptLevel("enterprise")}
                      className={`p-3 rounded-xl border text-left transition relative cursor-pointer ${
                        optLevel === "enterprise"
                          ? "bg-indigo-500/10 border-indigo-400 text-slate-100"
                          : "bg-slate-950/40 border-slate-850 text-slate-400 hover:text-slate-250"
                      }`}
                    >
                      <div className="text-[11px] font-black uppercase">Enterprise</div>
                      <div className="text-[9px] text-indigo-400 font-mono font-bold">50% Compression</div>
                      <div className="text-[8.5px] text-slate-500 leading-tight pt-1 hidden sm:block">Fidelity-certified dynamic systemic pruning guidelines.</div>
                    </button>
                  </div>
                </div>

              </div>

              {/* Informational baseline */}
              <div className="bg-slate-950/40 p-3.5 rounded-2xl border border-slate-850 text-[10.5px] text-slate-400 flex items-start gap-2 pt-4">
                <Info className="w-4 h-4 text-brand flex-shrink-0 mt-0.5" />
                <p className="leading-normal">
                  Calculation models run structural algorithms that safely enforce prompt constraints while wiping out redundant token variables. Calculated against current public provider token costs.
                </p>
              </div>

            </div>

            {/* CALCULATED OUTPUTS (5 columns) */}
            <div className="lg:col-span-5 bg-gradient-to-b from-[#111827] to-[#0A0F1A] border-2 border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand/5 rounded-full blur-2xl pointer-events-none" />
              
              <div className="space-y-6">
                <div className="flex items-center gap-1.5 pb-2 border-b border-slate-800/80">
                  <Calculator className="w-4.5 h-4.5 text-brand" />
                  <span className="text-xs font-mono font-black uppercase tracking-wider text-white">Calculated Monthly Deliveries</span>
                </div>

                {/* Sub row: Tokens representation */}
                <div className="grid grid-cols-2 gap-4 pb-2">
                  <div className="bg-slate-950/50 p-3.5 rounded-2xl border border-slate-850 text-left space-y-1">
                    <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Original input</span>
                    <span className="text-sm font-bold text-rose-400 font-mono block">
                      {originalTokens >= 1000000 
                        ? `${(originalTokens / 1000000).toFixed(1)}M` 
                        : originalTokens.toLocaleString()}
                    </span>
                    <span className="text-[8.5px] text-slate-400 block font-mono">tokens</span>
                  </div>

                  <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-emerald-500/20 text-left space-y-1 relative">
                    <div className="absolute top-1 right-1.5 text-[8.5px] text-emerald-400 font-black font-mono">
                      -{savingsPct * 100}%
                    </div>
                    <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Optimized input</span>
                    <span className="text-sm font-bold text-[#A5CF83] font-mono block">
                      {optimizedTokens >= 1000000 
                        ? `${(optimizedTokens / 1000000).toFixed(1)}M` 
                        : Math.round(optimizedTokens).toLocaleString()}
                    </span>
                    <span className="text-[8.5px] text-emerald-450 block font-mono">tokens saved</span>
                  </div>
                </div>

                {/* Main Metric Cards */}
                <div className="space-y-4">
                  
                  {/* Token Sav */}
                  <div className="flex justify-between items-center py-2.5 border-b border-slate-850 font-mono text-xs">
                    <span className="text-slate-400">Monthly Token Savings:</span>
                    <span className="text-[#A5CF83] font-bold">
                      {tokenSavings >= 1000000 
                        ? `${(tokenSavings / 1000000).toFixed(2)}M` 
                        : Math.round(tokenSavings).toLocaleString()} tokens
                    </span>
                  </div>

                  {/* Monthly money sav */}
                  <div className="flex justify-between items-center py-2.5 border-b border-slate-850 font-mono text-sm">
                    <span className="text-slate-300">Monthly Cash Reduction:</span>
                    <span className="text-white font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand to-[#ECB65F]">
                      ${monthlySavings.toFixed(2)} / mo
                    </span>
                  </div>

                  {/* Annual Savings Highlight frame */}
                  <div className="p-4 bg-brand/10 border border-brand/30 rounded-2xl text-center space-y-1">
                    <span className="text-[9px] font-mono font-black uppercase tracking-widest text-brand">Projected Annual Savings</span>
                    <div className="text-2xl sm:text-3xl font-black font-mono text-white">
                      ${annualSavings.toLocaleString([], { maximumFractionDigits: 0 })}
                    </div>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      Eliminated waste tokens that standard models digest as filler noise.
                    </p>
                  </div>

                  {/* ROI Percentage frame */}
                  <div className="flex justify-between items-center py-2 px-3 bg-slate-950/60 rounded-xl border border-slate-850 font-mono text-xs">
                    <span className="text-slate-450 flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5 text-[#A5CF83]" /> Expected ROI:
                    </span>
                    <span className="text-emerald-450 font-bold">
                      {roiPercentage === Infinity ? "Infinite" : `~${roiPercentage}%`} ROI
                    </span>
                  </div>

                </div>

              </div>

              <div className="pt-6 space-y-3">
                <button
                  onClick={onNavigateToSignup}
                  className="w-full py-3.5 bg-brand hover:bg-brand-hover text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition duration-150 shadow-xl cursor-pointer hover:shadow-brand/20 active:scale-95"
                >
                  Deploy this optimized blueprint
                </button>
                <div className="text-center font-mono text-[9px] text-slate-500">
                  *Based on subscription Tier with {savingsPct*100}% compaction rates.
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* CLAUDE COST COMPARISON */}
      <section className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 relative">
        <div className="absolute top-[30%] right-[10%] w-[350px] h-[350px] bg-sky-500/5 rounded-full blur-[130px] pointer-events-none" />
        
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-[11px] font-mono uppercase tracking-widest text-[#ECB65F] font-bold">Model Tier Evaluation</h2>
          <h3 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tight">Claude Cost Comparison</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Anthropic's Claude weights carry specific API price indexes. We dynamically compile layout logic matching exact pipeline thresholds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Card 1: Haiku */}
          <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-7 flex flex-col justify-between space-y-6 hover:border-[#334155] transition duration-155">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[9px] uppercase tracking-wider font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">Lowest Cost</span>
                  <h4 className="text-lg font-black text-white pt-2">Claude Haiku</h4>
                </div>
                <div className="text-[10px] font-mono font-bold text-slate-400">
                  Input: $0.25/M
                </div>
              </div>
              
              <div className="border-t border-slate-800 pt-3 space-y-2">
                <span className="text-[9.5px] uppercase tracking-widest text-slate-500 font-mono font-bold block">Best For:</span>
                <ul className="text-xs text-slate-300 space-y-2 font-sans">
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span>Classification & categorization</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span>Rapid summaries & tags</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span>High-volume simple tasks</span>
                  </li>
                </ul>
              </div>

              <div className="bg-[#0b101b] p-3 rounded-xl border border-slate-850 space-y-1">
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                  <span>Optimized Cost Level</span>
                  <span className="text-emerald-400 font-bold">-25% Saved</span>
                </div>
                <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                  <div className="bg-emerald-400 h-full w-[25%]" />
                </div>
              </div>
            </div>

            <div className="pt-2 font-mono text-[10px] text-slate-500 flex justify-between">
              <span>Fidelity Standard:</span>
              <span className="text-slate-350">High Compression OK</span>
            </div>
          </div>

          {/* Card 2: Sonnet */}
          <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-7 flex flex-col justify-between space-y-6 hover:border-[#334155] transition duration-155 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-brand" />
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[9px] uppercase tracking-wider font-mono font-bold text-brand bg-brand/10 px-2 py-0.5 rounded">Balanced Cost</span>
                  <h4 className="text-lg font-black text-white pt-2">Claude Sonnet</h4>
                </div>
                <div className="text-[10px] font-mono font-bold text-slate-400">
                  Input: $3.00/M
                </div>
              </div>
              
              <div className="border-t border-slate-800 pt-3 space-y-2">
                <span className="text-[9.5px] uppercase tracking-widest text-slate-500 font-mono font-bold block">Best For:</span>
                <ul className="text-xs text-slate-300 space-y-2 font-sans">
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-brand flex-shrink-0" />
                    <span>Extreme coding assistance</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-brand flex-shrink-0" />
                    <span>Business writing and analysis</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-brand flex-shrink-0" />
                    <span>Heavy systems thinking & logic</span>
                  </li>
                </ul>
              </div>

              <div className="bg-[#0b101b] p-3 rounded-xl border border-slate-850 space-y-1">
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                  <span>Optimized Cost Level</span>
                  <span className="text-brand font-bold">-40% Saved</span>
                </div>
                <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                  <div className="bg-brand h-full w-[40%]" />
                </div>
              </div>
            </div>

            <div className="pt-2 font-mono text-[10px] text-slate-500 flex justify-between">
              <span>Fidelity Standard:</span>
              <span className="text-brand">Excellent (No drift)</span>
            </div>
          </div>

          {/* Card 3: Opus */}
          <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-7 flex flex-col justify-between space-y-6 hover:border-[#334155] transition duration-155">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[9px] uppercase tracking-wider font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">Premium Cost</span>
                  <h4 className="text-lg font-black text-white pt-2">Claude Opus</h4>
                </div>
                <div className="text-[10px] font-mono font-bold text-slate-400">
                  Input: $15.00/M
                </div>
              </div>
              
              <div className="border-t border-slate-800 pt-3 space-y-2">
                <span className="text-[9.5px] uppercase tracking-widest text-slate-500 font-mono font-bold block">Best For:</span>
                <ul className="text-xs text-slate-300 space-y-2 font-sans">
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-indigo-450 flex-shrink-0" />
                    <span>Scientific research validation</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-indigo-455 flex-shrink-0" />
                    <span>Complex systemic architecture</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-indigo-460 flex-shrink-0" />
                    <span>Multi-tiered logical thinking</span>
                  </li>
                </ul>
              </div>

              <div className="bg-[#0b101b] p-3 rounded-xl border border-slate-850 space-y-1">
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                  <span>Optimized Cost Level</span>
                  <span className="text-indigo-400 font-bold">-52% Saved</span>
                </div>
                <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                  <div className="bg-indigo-400 h-full w-[52%]" />
                </div>
              </div>
            </div>

            <div className="pt-2 font-mono text-[10px] text-slate-500 flex justify-between">
              <span>Fidelity Standard:</span>
              <span className="text-indigo-450">Advanced constraint check</span>
            </div>
          </div>

        </div>
        
        {/* Footnote savings badge */}
        <div className="bg-[#0F172A] p-4.5 rounded-2xl border border-slate-800 text-center max-w-md mx-auto text-[11px] font-mono text-slate-400 leading-normal">
          💡 <span className="text-emerald-400 font-bold">Optimization Benefit</span>: Running Claude Opus prompts through Token Optimizer AI saves an estimated <span className="text-white font-extrabold">$7.80 per million tokens</span>.
        </div>
      </section>

      {/* TOKEN SAVINGS EXPLAINER */}
      <section className="py-20 sm:py-28 bg-[#162032]/20 border-y border-slate-800/80 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <h2 className="text-[11px] font-mono uppercase tracking-widest text-emerald-400 font-bold">Cost-Cutting Vectors</h2>
            <h3 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tight">How Token Optimizer Saves Money</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Our lexical compiler works on multiple dimensions to drastically lower model parsing workloads.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Explainer 1 */}
            <div className="bg-[#1E293B] border border-[#334155]/60 rounded-3xl p-6.5 space-y-4 flex flex-col justify-between hover:border-[#ECB65F]/40 transition duration-150">
              <div className="space-y-3">
                <div className="h-10 w-10 text-brand bg-brand/10 rounded-xl flex items-center justify-center font-bold">
                  1
                </div>
                <h4 className="text-sm font-black uppercase text-white tracking-wider">1. Prompt Compression</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Removes conversational filler, polite preambles, recursive descriptions, and redundant semantic noise gracefully.
                </p>
              </div>
              <div className="pt-2 border-t border-slate-800/80 flex justify-between items-center">
                <span className="text-[10px] font-mono text-slate-550 uppercase font-black">Average Savings</span>
                <span className="text-xs font-mono font-extrabold text-[#A5CF83] bg-emerald-500/10 px-2 py-0.5 rounded">10-40%</span>
              </div>
            </div>

            {/* Explainer 2 */}
            <div className="bg-[#1E293B] border border-[#334155]/60 rounded-3xl p-6.5 space-y-4 flex flex-col justify-between hover:border-[#ECB65F]/40 transition duration-150">
              <div className="space-y-3">
                <div className="h-10 w-10 text-brand bg-brand/10 rounded-xl flex items-center justify-center font-bold">
                  2
                </div>
                <h4 className="text-sm font-black uppercase text-white tracking-wider">2. Human Prompt Reconstruction</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Transforms cluttered, unorganized human prompts into XML-nested, highly structured templates.
                </p>
              </div>
              <div className="pt-2 border-t border-slate-800/80 flex justify-between items-center">
                <span className="text-[10px] font-mono text-slate-550 uppercase font-black">Average Savings</span>
                <span className="text-xs font-mono font-extrabold text-brand bg-brand/10 px-2 py-0.5 rounded">20-60%</span>
              </div>
            </div>

            {/* Explainer 3 */}
            <div className="bg-[#1E293B] border border-[#334155]/60 rounded-3xl p-6.5 space-y-4 flex flex-col justify-between hover:border-[#ECB65F]/40 transition duration-150">
              <div className="space-y-3">
                <div className="h-10 w-10 text-indigo-400 bg-indigo-500/10 rounded-xl flex items-center justify-center font-bold">
                  3
                </div>
                <h4 className="text-sm font-black uppercase text-white tracking-wider">3. Output Discipline</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Instructs the model with explicit formatting bounds, trimming costly chatter and conversational meta-explanations.
                </p>
              </div>
              <div className="pt-2 border-t border-slate-800/80 flex justify-between items-center">
                <span className="text-[10px] font-mono text-slate-550 uppercase font-black">Average Savings</span>
                <span className="text-xs font-mono font-extrabold text-[#ECB65F] bg-amber-500/10 px-2 py-0.5 rounded">20-80%</span>
              </div>
            </div>

            {/* Explainer 4 */}
            <div className="bg-[#1E293B] border border-[#334155]/60 rounded-3xl p-6.5 space-y-4 flex flex-col justify-between hover:border-[#ECB65F]/40 transition duration-150">
              <div className="space-y-3">
                <div className="h-10 w-10 text-cyan-400 bg-cyan-500/10 rounded-xl flex items-center justify-center font-bold">
                  4
                </div>
                <h4 className="text-sm font-black uppercase text-white tracking-wider">4. Model Selection</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Recommends the minimum cost, fully capable LLM instance for any particular payload query automatically.
                </p>
              </div>
              <div className="pt-2 border-t border-slate-800/80 flex justify-between items-center">
                <span className="text-[10px] font-mono text-slate-550 uppercase font-black">Potential Savings</span>
                <span className="text-xs font-mono font-extrabold text-cyan-400 bg-cyan-550/10 px-2 py-0.5 rounded">50-90%</span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* TRUST SYMBOLS / RECOGNITION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12">
        <div className="bg-[#1E293B]/45 border border-slate-800/80 rounded-2xl p-5 shadow-inner">
          <p className="text-center text-[10px] uppercase font-mono tracking-widest text-slate-500 font-bold mb-4">
            Certified Compatible & Supported Infrastructure
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="bg-slate-950/40 p-3.5 rounded-xl border border-slate-850 hover:border-brand/35 transition flex flex-col justify-center items-center gap-1">
              <span className="text-[11px] font-black text-white uppercase">OpenAI Compatible</span>
              <span className="text-[9px] font-mono text-slate-450">Seamless REST compilation</span>
            </div>
            <div className="bg-slate-950/40 p-3.5 rounded-xl border border-slate-850 hover:border-brand/35 transition flex flex-col justify-center items-center gap-1">
              <span className="text-[11px] font-black text-slate-100 uppercase">Claude Compatible</span>
              <span className="text-[9px] font-mono text-slate-450">Core context compression</span>
            </div>
            <div className="bg-slate-950/40 p-3.5 rounded-xl border border-slate-850 hover:border-brand/35 transition flex flex-col justify-center items-center gap-1">
              <span className="text-[11px] font-black text-white uppercase">Gemini Compatible</span>
              <span className="text-[9px] font-mono text-slate-450">Real-time router matching</span>
            </div>
            <div className="bg-slate-950/40 p-3.5 rounded-xl border border-slate-850 hover:border-brand/35 transition flex flex-col justify-center items-center gap-1">
              <span className="text-[11px] font-black text-[#A5CF83] uppercase">Enterprise Ready</span>
              <span className="text-[9px] font-mono text-slate-450">Private ISO compliant nodes</span>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING PLANS SECTION */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-[11px] font-mono uppercase tracking-widest text-brand font-bold">Simple, Clear plans</h2>
          <h3 className="text-3xl sm:text-5xl font-black text-white uppercase tracking-tight">Structured Subscriptions</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-2xl mx-auto">
            Choose the subscription package that maps to your personal development cycle or your enterprise-grade prompt pipeline. Save 20% on all plans with annual billing.
          </p>

          {/* Annual Billing Switch */}
          <div className="pt-4 flex items-center justify-center gap-3.5">
            <span className={`text-[11px] font-mono font-bold uppercase transition ${!isAnnual ? "text-white scale-102" : "text-slate-500"}`}>Billed Monthly</span>
            <button
              type="button"
              onClick={() => setIsAnnual(!isAnnual)}
              className="w-13 h-7 bg-slate-850 border border-slate-700/80 rounded-full p-1 transition relative cursor-pointer focus:outline-none"
            >
              <div 
                className={`w-5 h-5 bg-brand rounded-full shadow-md transition-all duration-200 transform ${isAnnual ? "translate-x-6 bg-[#A5CF83]" : "translate-x-0 bg-brand"}`} 
              />
            </button>
            <div className="flex items-center gap-2">
              <span className={`text-[11px] font-mono font-bold uppercase transition ${isAnnual ? "text-[#A5CF83] scale-102" : "text-slate-500"}`}>Billed Annually</span>
              <span className="bg-[#A5CF83]/15 text-[#A5CF83] text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded-md border border-[#A5CF83]/20 animate-pulse">
                Save 20%
              </span>
            </div>
          </div>
        </div>

        {/* 5-Column Pricing Card Responsive Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 items-stretch pt-4">
          
          {/* FREE PLAN */}
          <div className="bg-[#1E293B] border border-[#334155]/60 rounded-3xl p-5 flex flex-col justify-between space-y-6 shadow-md hover:border-slate-700 transition relative">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <span className="text-[9px] font-mono font-black uppercase tracking-wider text-slate-450 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">Starter</span>
                <span className="text-[8px] font-mono font-black text-slate-450 bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded leading-none">Standard</span>
              </div>
              <div>
                <h4 className="text-base font-extrabold text-white uppercase font-mono">Free</h4>
                <p className="text-[10px] text-slate-450 mt-0.5">Explore baseline capabilities</p>
              </div>
              <div className="flex items-baseline gap-1 pt-1">
                <span className="text-3xl font-black text-white font-mono">₹0</span>
                <span className="text-[10.5px] text-slate-455">/ forever</span>
              </div>
              <p className="text-[11.5px] text-slate-400 leading-normal">
                Explore token optimization, prompt analysis, and cost estimation with essential tools for learning and experimentation.
              </p>
              <ul className="text-slate-350 text-[11px] space-y-2 pt-3.5 border-t border-slate-800/80">
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>20 Optimizations Per Day</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Basic Token Analysis</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Basic Prompt Optimization</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Basic Model Recommendation</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Community Support</span>
                </li>
              </ul>
            </div>
            <button
              onClick={onNavigateToDemo}
              type="button"
              className="w-full py-3 bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-300 font-bold font-sans tracking-wide text-xs uppercase rounded-xl transition cursor-pointer"
            >
              Get Started Free
            </button>
          </div>

          {/* STARTER PLAN (Most Popular badge) */}
          <div className="bg-[#1E293B] border-2 border-brand rounded-3xl p-5 flex flex-col justify-between space-y-6 shadow-xl hover:border-brand-hover transition relative">
            <span className="absolute top-[-11px] right-4 bg-brand text-slate-950 font-black font-mono text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-full shadow-md leading-none">
              Most Popular
            </span>
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <span className="text-[9px] font-mono font-black uppercase tracking-wider text-brand">Regular</span>
                <span className="text-[8px] font-mono font-black text-brand bg-brand/10 px-1.5 py-0.5 rounded leading-none">Saves 20%</span>
              </div>
              <div>
                <h4 className="text-base font-extrabold text-white uppercase font-mono">Starter</h4>
                <p className="text-[10px] text-slate-450 mt-0.5">Saves up to ₹960/yr</p>
              </div>
              <div className="flex items-baseline gap-1 pt-1">
                <span className="text-3xl font-black text-brand font-mono">₹{isAnnual ? "319" : "399"}</span>
                <span className="text-[10.5px] text-slate-450">/ month</span>
              </div>
              <p className="text-[11.5px] text-slate-300 leading-normal">
                Perfect for individual developers, students, and creators who regularly work with AI prompts and want lower token costs.
              </p>
              <ul className="text-slate-250 text-[11px] space-y-2 pt-3.5 border-t border-brand/20">
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span className="font-semibold text-white">500 Optimizations / Month</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Advanced Token Analysis</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Prompt Optimization</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Cost Calculator</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>OpenAI & Gemini Support</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Export Results & History</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Email Support</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => handleStartCheckout("Starter Plan", isAnnual ? "319" : "399", isAnnual ? "3.99" : "4.99")}
              type="button"
              className="w-full py-3 bg-brand hover:bg-brand-hover text-slate-955 font-black font-mono tracking-wider text-[10px] uppercase rounded-xl transition cursor-pointer shadow-md shadow-brand/10"
            >
              Start Starter Plan
            </button>
          </div>

          {/* PRO PLAN (Best Value Badge) */}
          <div className="bg-[#1E293B] border-2 border-[#ECB65F] rounded-3xl p-5 flex flex-col justify-between space-y-6 shadow-2xl hover:border-[#ECB65F]/85 transition relative">
            <span className="absolute top-[-11px] right-4 bg-[#ECB65F] text-slate-955 font-black font-mono text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-full shadow-md leading-none">
              Best Value
            </span>
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <span className="text-[9px] font-mono font-black uppercase tracking-wider text-[#ECB65F]">Advanced</span>
                <span className="text-[8px] font-mono font-black text-[#ECB65F] bg-[#ECB65F]/10 px-1.5 py-0.5 rounded leading-none">Saves 20%</span>
              </div>
              <div>
                <h4 className="text-base font-extrabold text-white uppercase font-mono">Professional</h4>
                <p className="text-[10px] text-slate-455 mt-0.5">Saves up to ₹3,600/yr</p>
              </div>
              <div className="flex items-baseline gap-1 pt-1">
                <span className="text-3xl font-black text-[#ECB65F] font-mono">₹{isAnnual ? "1199" : "1499"}</span>
                <span className="text-[10.5px] text-slate-455">/ month</span>
              </div>
              <p className="text-[11.5px] text-slate-300 leading-normal">
                Built for AI builders, freelancers, consultants, and prompt engineers managing advanced AI workflows.
              </p>
              <ul className="text-slate-205 text-[11px] space-y-2 pt-3.5 border-t border-[#ECB65F]/20">
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#ECB65F] flex-shrink-0 mt-0.5" />
                  <span className="font-extrabold text-white">Unlimited Optimizations</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#ECB65F] flex-shrink-0 mt-0.5" />
                  <span>Advanced Prompt Reconstruction</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#ECB65F] flex-shrink-0 mt-0.5" />
                  <span>AI Prompt Generator</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#ECB65F] flex-shrink-0 mt-0.5" />
                  <span>Claude & GPT Optimization</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#ECB65F] flex-shrink-0 mt-0.5" />
                  <span>Gemini & Mistral Pruning</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#ECB65F] flex-shrink-0 mt-0.5" />
                  <span>Cost Reduction Recommendations</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#ECB65F] flex-shrink-0 mt-0.5" />
                  <span>Prompt History & Saved Templates</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#ECB65F] flex-shrink-0 mt-0.5" />
                  <span>Analytics & Priority Support</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => handleStartCheckout("Pro Plan", isAnnual ? "1199" : "1499", isAnnual ? "14.99" : "18.99")}
              type="button"
              className="w-full py-3 bg-[#ECB65F] hover:bg-[#ECB65F]/90 text-slate-950 font-black font-mono tracking-wider text-[10px] uppercase rounded-xl transition cursor-pointer shadow-lg shadow-[#ECB65F]/15"
            >
              Start Pro Plan
            </button>
          </div>

          {/* TEAM PLAN (Collaboration badge) */}
          <div className="bg-[#1E293B] border border-[#334155]/60 rounded-3xl p-5 flex flex-col justify-between space-y-6 shadow-md hover:border-slate-700 transition relative">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <span className="text-[9px] font-mono font-black uppercase tracking-wider text-slate-455 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">Collaboration</span>
                <span className="text-[8px] font-mono font-black text-slate-450 bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded leading-none">Shared Access</span>
              </div>
              <div>
                <h4 className="text-base font-extrabold text-white uppercase font-mono">Team</h4>
                <p className="text-[10px] text-slate-450 mt-0.5">Saves up to ₹16,800/yr</p>
              </div>
              <div className="flex items-baseline gap-1 pt-1">
                <span className="text-3xl font-black text-white font-mono">₹{isAnnual ? "5599" : "6999"}</span>
                <span className="text-[10.5px] text-slate-450">/ month</span>
              </div>
              <p className="text-[11.5px] text-slate-400 leading-normal">
                Designed for agencies, startups, and growing teams managing AI operations across multiple users.
              </p>
              <ul className="text-slate-350 text-[11px] space-y-2 pt-3.5 border-t border-slate-800/80">
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Everything in Pro Plan</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span className="font-semibold text-white">Up To 10 Team Members</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Shared Prompt Library</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Team Analytics Dashboard</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Workspace Management Panel</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Role-Based Access Controls</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Agent / RAG Optimizers</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => handleStartCheckout("Team Plan", isAnnual ? "5599" : "6999", isAnnual ? "69.99" : "89.99")}
              type="button"
              className="w-full py-3 bg-[#0F172A] border border-slate-705 text-slate-350 hover:text-white font-bold font-mono tracking-wider text-[10px] uppercase rounded-xl transition cursor-pointer"
            >
              Start Team Plan
            </button>
          </div>

          {/* ENTERPRISE PLAN (Enterprise badge) */}
          <div className="bg-[#1E293B] border border-[#334155]/60 rounded-3xl p-5 flex flex-col justify-between space-y-6 shadow-md hover:border-slate-700 transition relative">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <span className="text-[9px] font-mono font-black uppercase tracking-wider text-slate-455 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">Enterprise</span>
                <span className="text-[8px] font-mono font-black text-[#A5CF83] bg-[#A5CF83]/10 px-1.5 py-0.5 rounded leading-none">Custom SLA</span>
              </div>
              <div>
                <h4 className="text-base font-extrabold text-white uppercase font-mono">Enterprise</h4>
                <p className="text-[10px] text-slate-450 mt-0.5">Scale & Compliance</p>
              </div>
              <div className="flex items-baseline gap-1 pt-1">
                <span className="text-2xl font-black text-white font-mono">Custom</span>
              </div>
              <p className="text-[11.5px] text-slate-400 leading-normal">
                Enterprise-grade AI infrastructure with dedicated resources, compliance controls, custom integrations.
              </p>
              <ul className="text-slate-350 text-[11px] space-y-2 pt-3.5 border-t border-slate-800/80">
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Everything in Team Plan</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span className="font-semibold text-white">Unlimited Users Limit</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Dedicated API Access Link</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Custom Compliance Rules</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>SSO & Private ISO Deployments</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>Dedicated Account Advisor</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-brand flex-shrink-0 mt-0.5" />
                  <span>99.9% Core Ingress SLA</span>
                </li>
              </ul>
            </div>
            <button
              onClick={onNavigateToSignup}
              type="button"
              className="w-full py-3 bg-[#0F172A] border border-slate-705 text-slate-350 hover:text-white font-bold font-mono tracking-wider text-[10px] uppercase rounded-xl transition cursor-pointer"
            >
              Contact Sales
            </button>
          </div>

        </div>

      </section>

      {/* ROI SHOWCASE */}
      <section className="py-20 sm:py-28 bg-[#162032]/25 border-y border-slate-800/80 relative">
        <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-brand/5 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* ROI TEXT WORKSPACE (5 columns) */}
            <div className="lg:col-span-5 space-y-6">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#ECB65F] bg-[#ECB65F]/15 px-3 py-1 rounded-full border border-[#ECB65F]/20">
                Performance Showcase Case-Study
              </span>
              <h3 className="text-2xl sm:text-4xl font-sans font-black text-white uppercase tracking-tight leading-tight">
                Corporate Scale <br />Enterprise Cost Reduction
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Check this comparison of standard prompt workloads evaluating a system that issues <span className="text-white font-black font-semibold">100 Million Tokens per month</span>. Token Optimizer streamlines linguistic weight before it hits compiler APIs.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="bg-[#1E293B] border border-slate-800 p-4 rounded-2xl">
                  <div className="text-[10px] uppercase font-mono text-slate-450 block font-bold">Without Optimization</div>
                  <div className="text-xl font-bold font-mono text-rose-455 pt-1">$300 / mo</div>
                </div>

                <div className="bg-[#1E293B] border border-[#334155] p-4 rounded-2xl">
                  <div className="text-[10px] uppercase font-mono text-slate-400 block font-bold">With Optimization</div>
                  <div className="text-xl font-bold font-mono text-[#A5CF83] pt-1">$180 / mo</div>
                </div>
              </div>

              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3">
                <TrendingDown className="w-8 h-8 text-emerald-400 flex-shrink-0" />
                <div className="leading-normal">
                  <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 block font-bold">Total Annual Savings</span>
                  <span className="text-lg font-black font-mono text-white">$120/mo ($1,440/yr Saved)</span>
                </div>
              </div>
            </div>

            {/* ROI RECHARTS GRAPH WORKSPACE (7 columns) */}
            <div className="lg:col-span-7 bg-[#1E293B] border border-[#334155]/60 rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-2xl relative">
              <div className="space-y-4">
                <div className="flex justify-between items-center sm:pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <BarChart4 className="w-4 h-4 text-brand" />
                    <span className="text-[11px] font-mono font-black uppercase tracking-wider text-slate-205">Cumulative Costs Over 12 Months ($)</span>
                  </div>
                  <span className="text-[9px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded">
                    40% Token Pruned
                  </span>
                </div>

                {/* Main Graph Area */}
                <div className="h-64 sm:h-80 w-full pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorWithout" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                          <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorWith" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                      <XAxis dataKey="name" stroke="#6b7280" fontSize={10} fontStyle="italic" />
                      <YAxis stroke="#6b7280" fontSize={10} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: "#1e293b", borderColor: "#334155", borderRadius: "12px", fontSize: "11px" }}
                        labelStyle={{ color: "#94a3b8", fontWeight: "bold" }}
                      />
                      <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: "11px" }} />
                      <Area 
                        type="monotone" 
                        dataKey="Without Token Optimizer ($)" 
                        stroke="#ef4444" 
                        strokeWidth={2}
                        fillOpacity={1} 
                        fill="url(#colorWithout)" 
                      />
                      <Area 
                        type="monotone" 
                        dataKey="With Token Optimizer ($)" 
                        stroke="#10b981" 
                        strokeWidth={2}
                        fillOpacity={1} 
                        fill="url(#colorWith)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="text-center text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-800">
                  *Savings projection charts show cumulative API expenditure reduction parameters for standard prompts.
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* FEATURE COMPARISON TABLE */}
      <section className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-[11px] font-mono uppercase tracking-widest text-[#A5CF83] font-bold">In-Depth Comparison</h2>
          <h3 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tight">Full Feature Specification</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Evaluate exact capabilities across our four tiered plan tiers.
          </p>
        </div>

        {/* Feature comparison table block */}
        <div className="bg-[#1E293B] border border-[#334155]/60 rounded-3xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-sans text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#0f172a] border-b border-slate-800 text-slate-350 text-[10.5px] font-mono uppercase tracking-widest font-black">
                  <th className="p-5">Supported Core Capabilities</th>
                  <th className="p-5">Free Plan</th>
                  <th className="p-5 text-brand">Pro Plan</th>
                  <th className="p-5">Team Plan</th>
                  <th className="p-5">Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-300">
                
                <tr>
                  <td className="p-5 font-bold text-white">Prompt Optimization</td>
                  <td className="p-5">Basic Engine</td>
                  <td className="p-5 text-brand font-semibold">Advanced Engine</td>
                  <td className="p-5">Advanced Engine</td>
                  <td className="p-5">Custom Optimized Rules</td>
                </tr>

                <tr>
                  <td className="p-5 font-bold text-white">Prompt Reconstruction</td>
                  <td className="p-5 text-slate-550">❌ Unavailable</td>
                  <td className="p-5">Standard XML Mapping</td>
                  <td className="p-5">Shared Team Templates</td>
                  <td className="p-5">High Capacity programmatic</td>
                </tr>

                <tr>
                  <td className="p-5 font-bold text-white">AI Prompt Generator</td>
                  <td className="p-5 text-slate-550">❌ Unavailable</td>
                  <td className="p-5">Standard Generative Sandbox</td>
                  <td className="p-5">Shared Sandbox Presets</td>
                  <td className="p-5">Unlimited custom APIs</td>
                </tr>

                <tr>
                  <td className="p-5 font-bold text-white">Claude Optimization</td>
                  <td className="p-5 text-slate-550">❌ Unavailable</td>
                  <td className="p-5">Full (Haiku, Sonnet, Opus)</td>
                  <td className="p-5">Full + Shared History</td>
                  <td className="p-5">Dedicated router gateways</td>
                </tr>

                <tr>
                  <td className="p-5 font-bold text-white">Model Recommendation</td>
                  <td className="p-5">Basic Metrics</td>
                  <td className="p-5 text-brand font-semibold">Standard Engine</td>
                  <td className="p-5">Team shared recommendations</td>
                  <td className="p-5">Custom isolation models</td>
                </tr>

                <tr>
                  <td className="p-5 font-bold text-white">Prompt History</td>
                  <td className="p-5">24 Hours (Guest Cache)</td>
                  <td className="p-5">Unlimited Secure History</td>
                  <td className="p-5">Unlimited Shared History</td>
                  <td className="p-5">Enterprise compliance sync</td>
                </tr>

                <tr>
                  <td className="p-5 font-bold text-white">Templates Library</td>
                  <td className="p-5">5 Basic Templates</td>
                  <td className="p-5">Unlimited personal Library</td>
                  <td className="p-5">Unlimited Shared Team Rooms</td>
                  <td className="p-5">Direct Rules registry API</td>
                </tr>

                <tr>
                  <td className="p-5 font-bold text-white">Analytics</td>
                  <td className="p-5">Basic character check</td>
                  <td className="p-5">30-Day Cost Charts</td>
                  <td className="p-5">Team high-resolution board</td>
                  <td className="p-5">Custom CSV & Compliance logs</td>
                </tr>

                <tr>
                  <td className="p-5 font-bold text-white">API Access</td>
                  <td className="p-5 text-slate-550">❌ Unavailable</td>
                  <td className="p-5 text-slate-550">❌ Unavailable</td>
                  <td className="p-5">Team Shared Token keys</td>
                  <td className="p-5">High capacity programmatic</td>
                </tr>

                <tr>
                  <td className="p-5 font-bold text-white">Team Collaboration</td>
                  <td className="p-5 text-slate-550">❌ Unavailable</td>
                  <td className="p-5 text-slate-550">❌ Unavailable</td>
                  <td className="p-5">Up to 10 Members supported</td>
                  <td className="p-5">Unlimited Multi-User pools</td>
                </tr>

                <tr>
                  <td className="p-5 font-bold text-white">Support & SLA</td>
                  <td className="p-5">Community forum</td>
                  <td className="p-5">Standard Priority Email</td>
                  <td className="p-5">24h Priority support</td>
                  <td className="p-5">Dedicated compliance manager</td>
                </tr>

              </tbody>
            </table>
          </div>
        </div>

      </section>

      {/* CUSTOMER SUCCESS STATISTICS */}
      <section className="py-20 sm:py-28 bg-[#162032]/20 border-y border-slate-800/80 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <h2 className="text-[11px] font-mono uppercase tracking-widest text-[#ECB65F] font-bold">Metrics that matter</h2>
            <h3 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tight">Customer Results</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              We compile and audit metric milestones regularly based on real corporate integrations.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            
            <div className="bg-[#1E293B] border border-slate-800 rounded-3xl p-6 text-center space-y-1.5 hover:border-slate-700 transition">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#A5CF83] font-mono block">35%</span>
              <span className="text-[10px] font-mono uppercase font-black tracking-wider text-slate-400">Average Token Reduction</span>
              <p className="text-[9.5px] text-slate-500 pt-1 leading-normal">Safely compresses redundant context elements.</p>
            </div>

            <div className="bg-[#1E293B] border border-slate-800 rounded-3xl p-6 text-center space-y-1.5 hover:border-slate-700 transition">
              <span className="text-2xl sm:text-3xl font-extrabold text-brand font-mono block">42%</span>
              <span className="text-[10px] font-mono uppercase font-black tracking-wider text-slate-400">Average Cost Savings</span>
              <p className="text-[9.5px] text-slate-500 pt-1 leading-normal">Direct decrease in provider monthly invoices.</p>
            </div>

            <div className="bg-[#1E293B] border border-slate-800 rounded-3xl p-6 text-center space-y-1.5 hover:border-slate-700 transition">
              <span className="text-2xl sm:text-3xl font-extrabold text-indigo-400 font-mono block">68%</span>
              <span className="text-[10px] font-mono uppercase font-black tracking-wider text-slate-400">Highest Recorded Savings</span>
              <p className="text-[9.5px] text-slate-500 pt-1 leading-normal">Achieved on high redundancy recursive chats.</p>
            </div>

            <div className="bg-[#1E293B] border border-slate-800 rounded-3xl p-6 text-center space-y-1.5 hover:border-slate-700 transition">
              <span className="text-2xl sm:text-3xl font-extrabold text-cyan-400 font-mono block">94%</span>
              <span className="text-[10px] font-mono uppercase font-black tracking-wider text-slate-400">Model Selector Accuracy</span>
              <p className="text-[9.5px] text-slate-500 pt-1 leading-normal">Perfect semantic fit for incoming workloads.</p>
            </div>

            <div className="bg-[#1E293B] border border-slate-800 rounded-3xl p-6 text-center space-y-1.5 hover:border-slate-700 transition">
              <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono block">4.9/5</span>
              <span className="text-[10px] font-mono uppercase font-black tracking-wider text-slate-400">Customer Satisfaction</span>
              <p className="text-[9.5px] text-slate-500 pt-1 leading-normal">Certified on third-party G2 peer reviews.</p>
            </div>

          </div>

        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-20 sm:py-28 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        <div className="text-center space-y-3">
          <h2 className="text-[11px] font-mono uppercase tracking-widest text-brand font-bold">Your Questions Answered</h2>
          <h3 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tight">Frequently Asked Questions</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Clarify procedural and invoicing guidelines mapping to Token Optimizer AI.
          </p>
        </div>

        {/* Accoridon Box */}
        <div className="space-y-4">
          
          {[
            {
              q: "How much can I save?",
              a: "Most active users witness on average between 25% and 45% of token invoicing costs. Exact numbers correspond directly to your target model and the redundant structural layouts within raw human prompts."
            },
            {
              q: "Can I use Claude models?",
              a: "Yes. Token Optimizer is tailor-tuned for Anthropic Claude frameworks. It supports Claude Haiku, Claude Sonnet, and Claude Opus configurations, compiling syntactic variables to lower raw parser overhead."
            },
            {
              q: "Does it work with human-written prompts?",
              a: "Yes. The platform's Human Prompt Reconstruction mode takes cluttered, noisy, or unorganized human-written prompts and automatically restructures them into highly disciplined, logically structured XML layouts before matching them to the compiler."
            },
            {
              q: "Can teams use it?",
              a: "Yes. Team and Enterprise subscription packages include full support for up to 10 and unlimited members respectively. This licenses shared library assets, version snapshots, collaborative analytics workspaces, and key integrations."
            }
          ].map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div 
                key={idx}
                className="bg-[#1E293B] border border-slate-800 rounded-2xl overflow-hidden transition"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-5 sm:p-6 text-left flex justify-between items-center text-slate-200 hover:text-white transition cursor-pointer"
                >
                  <span className="text-xs sm:text-sm font-black uppercase tracking-wider">{item.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-450 transition duration-200 ${isOpen ? "rotate-180 text-brand" : ""}`} />
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      <p className="px-5 sm:px-6 pb-6 text-xs text-slate-400 leading-relaxed border-t border-slate-850 pt-4 bg-[#141b29]/50">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

        </div>

      </section>

      {/* CHECKOUT WIZARD MODAL CONTAINER */}
      <AnimatePresence>
        {checkoutPlan && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              id="checkout-modal-card"
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="bg-[#1E293B] border border-slate-800 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              
              {/* MODAL HEADER */}
              <div id="checkout-modal-header" className="p-6 border-b border-slate-800/80 flex justify-between items-center bg-[#151D2A]/60">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-brand animate-pulse" />
                    <h3 className="text-sm font-black font-mono uppercase tracking-wider text-white">SECURE TRANSACT PORTAL</h3>
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono">STEP 2 OF 3: BIND PREMIUM IDENTITY</p>
                </div>
                <button
                  id="btn-close-checkout"
                  type="button"
                  onClick={() => setCheckoutPlan(null)}
                  className="px-2.5 py-1 text-[10px] font-mono border border-slate-800 hover:border-slate-700 bg-[#0F172A]/80 hover:text-white rounded-lg transition"
                >
                  ESC / ABORT
                </button>
              </div>

              {/* LIVE WIZARD VIEWPORTS */}
              <div id="checkout-modal-viewport" className="p-6 overflow-y-auto space-y-6 flex-grow">
                
                {/* STATE 1: LOCATION AUTO-DETECTION PROGRESS */}
                {checkoutStep === "detecting" && (
                  <div id="viewport-detecting" className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="relative">
                      <div className="absolute inset-0 bg-brand/20 rounded-full blur-xl animate-ping" />
                      <div className="w-16 h-16 rounded-full bg-slate-900 border border-brand/40 flex items-center justify-center text-brand relative z-10">
                        <Globe className="w-8 h-8 animate-spin" style={{ animationDuration: "3s" }} />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-black uppercase text-white tracking-widest font-mono">PINGING NEAREST LEDGER OVERLAYS...</h4>
                      <p className="text-[11px] text-slate-400 max-w-xs leading-relaxed font-sans">
                        Detecting geo-coordinates for optimal gateway selection compliance...
                      </p>
                    </div>
                    <div className="w-48 bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800/40">
                      <motion.div 
                        initial={{ x: "-100%" }}
                        animate={{ x: "0%" }}
                        transition={{ duration: 1.25, repeat: Infinity, ease: "linear" }}
                        className="bg-brand h-full w-full rounded-full"
                      />
                    </div>
                  </div>
                )}

                {/* STATE 2: ACTIVE BILLING GATEWAY WITH DYNAMIC REGIONAL FLAGS */}
                {checkoutStep === "gateway" && (
                  <div id="viewport-gateway" className="space-y-5">
                    
                    {/* PLAN INVOICE HEADER RECIEPT */}
                    <div className="bg-[#0F172A]/80 border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
                      <div className="space-y-0.5 text-left">
                        <span className="text-[8px] font-mono font-black text-brand bg-brand/10 border border-brand/20 px-1.5 py-0.5 rounded leading-none">
                          {checkoutPlan.period.toUpperCase()} BILLING CYCLE
                        </span>
                        <h4 className="text-sm font-black text-white font-mono uppercase pt-1">{checkoutPlan.name}</h4>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-black text-brand font-mono">
                          {detectedCountry === "IN" ? `₹${checkoutPlan.priceINR}` : `$${checkoutPlan.priceUSD}`}
                        </div>
                        <p className="text-[9px] text-slate-500 font-mono">/ recurring month</p>
                      </div>
                    </div>

                    {/* LOCATION DETECTION STAT BANNER & MANUAL INTERFACE SWITCH KEYS */}
                    <div className="bg-slate-900/60 border border-slate-800 p-3.5 rounded-2xl space-y-3">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono text-slate-400 font-bold flex items-center gap-1.5 uppercase">
                          <Globe className="w-3.5 h-3.5 text-brand" /> Geolocation Match:
                        </span>
                        <div className="flex gap-1">
                          <button
                            id="opt-geo-in"
                            type="button"
                            onClick={() => {
                              setDetectedCountry("IN");
                              setDetectedCurrency("INR");
                              setValidationError("");
                            }}
                            className={`px-2 py-1 rounded text-[9px] font-black tracking-wide uppercase transition ${
                              detectedCountry === "IN" 
                                ? "bg-cyan-500/20 text-[#ECB65F] border border-cyan-500/35" 
                                : "bg-slate-950 text-slate-500 hover:text-slate-350"
                            }`}
                          >
                            INDIA 🇮🇳
                          </button>
                          <button
                            id="opt-geo-global"
                            type="button"
                            onClick={() => {
                              setDetectedCountry("US");
                              setDetectedCurrency("USD");
                              setValidationError("");
                            }}
                            className={`px-2 py-1 rounded text-[9px] font-black tracking-wide uppercase transition ${
                              detectedCountry !== "IN" 
                                ? "bg-violet-500/20 text-indigo-300 border border-violet-500/35" 
                                : "bg-slate-950 text-slate-500 hover:text-slate-350"
                            }`}
                          >
                            GLOBAL 🌐
                          </button>
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500 font-mono text-left leading-tight">
                        Mapped to <span className="text-white font-bold">{detectedCountry === "IN" ? "Razorpay Gateway Network" : "Stripe Ledger Terminal"}</span> based on {detectionSource}.
                      </p>
                    </div>

                    {/* SECURITY GATEWAY FORMS */}
                    <form onSubmit={handleExecutePayment} className="space-y-4">
                      
                      {detectedCountry === "IN" ? (
                        /* India: Razorpay Simulated Gateway Portal */
                        <div id="form-razorpay" className="space-y-4 text-left">
                          
                          <div className="flex items-center gap-2 pb-1 border-b border-cyan-500/10">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                            <span className="text-[10px] font-mono font-black text-cyan-400 uppercase tracking-widest">RAZORPAY SECURE MODULE</span>
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            <button
                              id="btn-razor-upi"
                              type="button"
                              onClick={() => setIndiaGatewayOption("upi")}
                              className={`p-2.5 rounded-xl border text-center transition flex flex-col items-center justify-center gap-1 cursor-pointer ${
                                indiaGatewayOption === "upi"
                                  ? "border-cyan-500/50 bg-cyan-500/5 text-cyan-400"
                                  : "border-slate-800 bg-slate-900/40 hover:border-slate-700 text-slate-400"
                              }`}
                            >
                              <Smartphone className="w-4 h-4" />
                              <span className="text-[9px] font-mono font-black uppercase">UPI APP</span>
                            </button>
                            
                            <button
                              id="btn-razor-card"
                              type="button"
                              onClick={() => setIndiaGatewayOption("card")}
                              className={`p-2.5 rounded-xl border text-center transition flex flex-col items-center justify-center gap-1 cursor-pointer ${
                                indiaGatewayOption === "card"
                                  ? "border-cyan-500/50 bg-cyan-500/5 text-cyan-400"
                                  : "border-slate-800 bg-slate-900/40 hover:border-slate-700 text-slate-400"
                              }`}
                            >
                              <CreditCard className="w-4 h-4" />
                              <span className="text-[9px] font-mono font-black uppercase">CARD PAY</span>
                            </button>

                            <button
                              id="btn-razor-nb"
                              type="button"
                              onClick={() => setIndiaGatewayOption("netbanking")}
                              className={`p-2.5 rounded-xl border text-center transition flex flex-col items-center justify-center gap-1 cursor-pointer ${
                                indiaGatewayOption === "netbanking"
                                  ? "border-cyan-500/50 bg-cyan-500/5 text-cyan-400"
                                  : "border-slate-800 bg-slate-900/40 hover:border-slate-700 text-slate-400"
                              }`}
                            >
                              <Layers className="w-4 h-4" />
                              <span className="text-[9px] font-mono font-black uppercase">NETBANK</span>
                            </button>
                          </div>

                          {/* OPTION 1: UPI ID FIELDS */}
                          {indiaGatewayOption === "upi" && (
                            <div id="razorpay-upi-fields" className="space-y-1.5">
                              <label className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400">YOUR REGISTERED UPI VPA</label>
                              <input
                                id="input-razor-upi"
                                type="text"
                                placeholder="name@upi"
                                value={upiId}
                                onChange={(e) => setUpiId(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-800 hover:border-slate-700 focus:border-cyan-500/60 p-3 rounded-xl text-xs font-mono text-white tracking-wide"
                              />
                              <p className="text-[8px] font-mono text-slate-500">Supports GPay, PhonePe, Paytm, and BHIM app authentication triggers.</p>
                            </div>
                          )}

                          {/* OPTION 2: INDIAN DOMESTIC CREDIT CARD FIELDS */}
                          {indiaGatewayOption === "card" && (
                            <div id="razorpay-card-fields" className="space-y-3">
                              <div className="space-y-1.5">
                                <label className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400">CARDHOLDER NAME</label>
                                <input
                                  id="input-razor-cardname"
                                  type="text"
                                  placeholder="e.g., VIKRAM SHARMA"
                                  value={cardHolder}
                                  onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                                  className="w-full bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs font-mono text-white tracking-wide uppercase"
                                />
                              </div>
                              <div className="grid grid-cols-3 gap-2">
                                <div className="col-span-2 space-y-1.5">
                                  <label className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400">CARD NUMBER</label>
                                  <input
                                    id="input-razor-cardnum"
                                    type="text"
                                    maxLength={19}
                                    placeholder="4123 4567 8901 2345"
                                    value={cardNumber}
                                    onChange={(e) => setCardNumber(e.target.value.replace(/\W/gi, '').replace(/(.{4})/g, '$1 ').trim())}
                                    className="w-full bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs font-mono text-white tracking-wide"
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400">VALID TILL</label>
                                  <input
                                    id="input-razor-cardexp"
                                    type="text"
                                    maxLength={5}
                                    placeholder="MM/YY"
                                    value={cardExpiry}
                                    onChange={(e) => setCardExpiry(e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs font-mono text-white tracking-wide"
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400">CVV / SECURITY CVC</label>
                                  <input
                                    id="input-razor-cvv"
                                    type="password"
                                    maxLength={4}
                                    placeholder="***"
                                    value={cardCvc}
                                    onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, ""))}
                                    className="w-full bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs font-mono text-white tracking-wide"
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <span className="text-[8px] font-mono text-slate-500 select-none block pt-4">RuPay, Visa, Mastercard, and Diner's Club are fully verified.</span>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* OPTION 3: BANK LOGINS SELECTORS */}
                          {indiaGatewayOption === "netbanking" && (
                            <div id="razorpay-netbanking-fields" className="space-y-2">
                              <label className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400">SELECT BANKING ENTITY</label>
                              <select
                                id="select-razor-nb"
                                value={netbankSelected}
                                onChange={(e) => setNetbankSelected(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500/60 p-3 rounded-xl text-xs font-mono text-white cursor-pointer"
                              >
                                <option value="HDFC">HDFC BANK (PREFERRED)</option>
                                <option value="ICICI">ICICI DEPOSIT VAULTS</option>
                                <option value="SBI">STATE BANK OF INDIA</option>
                                <option value="AXIS">AXIS REDIRECT LINK</option>
                              </select>
                              <p className="text-[8px] font-mono text-slate-500">Upon checkout, you will be redirected to the secure bank portal to authorize payment transactions.</p>
                            </div>
                          )}

                        </div>
                      ) : (
                        /* Global: Stripe Secure Checkout Portal */
                        <div id="form-stripe" className="space-y-4 text-left">
                          
                          <div className="flex items-center gap-2 pb-1 border-b border-indigo-400/10">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#635BFF]" />
                            <span className="text-[10px] font-mono font-black text-indigo-300 uppercase tracking-widest">STRIPE INFRASTRUCTURE</span>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400">CARDHOLDER NAME</label>
                            <input
                              id="input-stripe-cardname"
                              type="text"
                              placeholder="e.g., SOPHIE CHEN"
                              value={cardHolder}
                              onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                              className="w-full bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs font-mono text-white tracking-wide uppercase"
                            />
                          </div>

                          <div className="grid grid-cols-4 gap-2">
                            <div className="col-span-3 space-y-1.5">
                              <label className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400">CARD NUMBER</label>
                              <div className="relative">
                                <input
                                  id="input-stripe-cardnum"
                                  type="text"
                                  maxLength={19}
                                  placeholder="4242 4242 4242 4242"
                                  value={cardNumber}
                                  onChange={(e) => setCardNumber(e.target.value.replace(/\W/gi, '').replace(/(.{4})/g, '$1 ').trim())}
                                  className="w-full bg-slate-900 border border-slate-800 pr-10 p-3 rounded-xl text-xs font-mono text-white tracking-wide"
                                />
                                <CreditCard className="w-4 h-4 text-slate-500 absolute right-3.5 top-3.5" />
                              </div>
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400">EXPIRY</label>
                              <input
                                id="input-stripe-cardexp"
                                type="text"
                                maxLength={5}
                                placeholder="MM/YY"
                                value={cardExpiry}
                                onChange={(e) => setCardExpiry(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs font-mono text-white tracking-wide"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400">SECURITY CVC CODE</label>
                              <input
                                id="input-stripe-cardcvc"
                                type="password"
                                maxLength={4}
                                placeholder="***"
                                value={cardCvc}
                                onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, ""))}
                                className="w-full bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs font-mono text-white tracking-wide"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400">POSTAL ZIP CODE</label>
                              <input
                                id="input-stripe-cardzip"
                                type="text"
                                maxLength={10}
                                placeholder="90210"
                                className="w-full bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs font-mono text-white tracking-wide"
                              />
                            </div>
                          </div>

                        </div>
                      )}

                      {/* ERROR HANDLERS */}
                      {validationError && (
                        <div id="checkout-err-alert" className="bg-red-500/10 border border-red-500/25 p-3 rounded-2xl text-[10px] font-mono text-red-400 text-left leading-relaxed">
                          ⚠️ ERROR: {validationError}
                        </div>
                      )}

                      {/* PLATFORM SECURE COMPLIANCE ACCESIBILITY STATS */}
                      <div className="flex items-center gap-2 px-3 py-2 bg-slate-900 border border-slate-800 rounded-2xl select-none">
                        <ShieldCheck className="w-4 h-4 text-[#A5CF83]" />
                        <span className="text-[9px] font-mono text-slate-450 uppercase tracking-tight text-left">
                          Merchant gateway uses industry standard 256-bit secure SSL routing cryptography.
                        </span>
                      </div>

                      {/* SUBMIT BUTTONS */}
                      <button
                        id="btn-submit-payment"
                        type="submit"
                        className={`w-full py-4 text-xs font-black font-mono tracking-widest uppercase rounded-2xl transition duration-150 cursor-pointer shadow-lg ${
                          detectedCountry === "IN"
                            ? "bg-[#002B49] hover:bg-[#001D33] text-white border border-cyan-400/30 hover:border-cyan-400 shadow-cyan-500/5"
                            : "bg-[#635BFF] hover:bg-[#5851EA] text-white shadow-indigo-600/10"
                        }`}
                      >
                        {detectedCountry === "IN" 
                          ? `Pay ₹${checkoutPlan.priceINR} via Razorpay` 
                          : `Pay $${checkoutPlan.priceUSD} with Stripe Checkout`
                        }
                      </button>

                    </form>

                  </div>
                )}

                {/* STATE 3: GATEWAY HANDSHAKE LEDGERS RESOLUTION */}
                {checkoutStep === "processing" && (
                  <div id="viewport-processing" className="py-12 flex flex-col items-center justify-center text-center space-y-6">
                    <div className="relative">
                      <div className="absolute inset-0 bg-brand/10 rounded-full blur-2xl animate-pulse" />
                      <div className="w-16 h-16 rounded-full bg-slate-900 border-2 border-dashed border-brand animate-spin flex items-center justify-center text-brand relative z-10" />
                    </div>
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-black uppercase tracking-wider text-white font-mono">FINANCIAL DEPOSIT CLEARANCE</h4>
                      <p className="text-[10px] text-[#A5CF83] bg-[#A5CF83]/10 border border-[#A5CF83]/20 px-2 py-0.5 rounded-full inline-block font-mono">
                        {processingStateLine}
                      </p>
                      <p className="text-[10.5px] text-slate-500 max-w-xs leading-relaxed font-sans pt-1">
                        Please do not refresh your window browser or trigger external routing swaps during dynamic clearance loops.
                      </p>
                    </div>
                  </div>
                )}

                {/* STATE 4: SUCCESS AND FINAL ACTIVATE SUBSCRIPTION BINDING */}
                {checkoutStep === "success" && (
                  <div id="viewport-success" className="space-y-5 py-4">
                    
                    {/* CONFETTI SHOT BANNER */}
                    <div className="flex flex-col items-center justify-center text-center space-y-3">
                      <div className="w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 animate-bounce">
                        <Check className="w-8 h-8" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-black text-white font-mono uppercase tracking-widest">TRANSACTION SECURED</h4>
                        <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                          Your regional sandbox payment was successfully captured and verified.
                        </p>
                      </div>
                    </div>

                    {/* OFFICIAL PRINTABLE DIGITAL RECEIPT INVOICE */}
                    <div className="bg-[#0F172A]/90 border border-slate-800 p-5 rounded-2xl space-y-3.5 text-left font-mono relative">
                      {/* Grid pattern background decorative lines */}
                      <div className="absolute right-4 top-4 select-none opacity-10">
                        <ShieldCheck className="w-16 h-16 text-emerald-400" />
                      </div>

                      <div className="text-[9px] text-[#A5CF83] font-black uppercase tracking-widest pb-1 border-b border-slate-800">
                        MERCHANT INVOICE / TICKET
                      </div>

                      <div className="grid grid-cols-2 gap-y-2 text-[10px] leading-tight">
                        <span className="text-slate-500">Billed Recipient:</span>
                        <span className="text-slate-350 text-right uppercase bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded leading-none truncate">
                          {isLoggedIn ? "AUTHENTICATED OPERATOR" : "GUEST SANDBOX PROFILE"}
                        </span>

                        <span className="text-slate-500">Authorized Plan:</span>
                        <span className="text-white font-black text-right uppercase">{checkoutPlan.name}</span>

                        <span className="text-slate-500">Settled Currency:</span>
                        <span className="text-white text-right font-black uppercase text-[10px]">{detectedCurrency}</span>

                        <span className="text-slate-500">Grand Invoice Sum:</span>
                        <span className="text-brand font-black text-right">
                          {detectedCountry === "IN" ? `₹${checkoutPlan.priceINR}` : `$${checkoutPlan.priceUSD}`}
                        </span>

                        <span className="text-slate-500">Ref Signature:</span>
                        <span className="text-slate-400 font-bold text-right truncate">{generatedTxnId}</span>

                        <span className="text-slate-500">Gateway Ledger:</span>
                        <span className="text-[#ECB65F] text-right">
                          {detectedCountry === "IN" ? "Razorpay Automated UPI Hub" : "Stripe secure ledger API"}
                        </span>
                      </div>

                      <div className="pt-2.5 border-t border-slate-800/80 flex items-center gap-1.5 font-sans">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[9px] text-slate-500 font-mono">Ledger transaction successfully stored on persistent distributed nodes.</span>
                      </div>
                    </div>

                    {/* GATEWAY BRAND SIGNATURE FOOTNOTE */}
                    <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-2xl text-left space-y-1 select-none">
                      <div className="text-[9.5px] text-[#A5CF83] font-black uppercase font-mono leading-none flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand" /> Provisioning Policy active
                      </div>
                      <p className="text-[10px] text-slate-450 leading-relaxed font-sans mt-1">
                        Benefits are bound instantly upon confirmation. Click Activate below to authorize the quota increment.
                      </p>
                    </div>

                    {/* ACTIVATE SYSTEM CONFIG BUTTON */}
                    <button
                      id="btn-activate-sub"
                      type="button"
                      onClick={handleConfirmActivation}
                      className="w-full py-4 text-xs font-black font-mono tracking-widest text-[#0F172A] bg-brand hover:bg-brand-hover rounded-2xl transition duration-150 cursor-pointer shadow-xl shadow-brand/10 uppercase"
                    >
                      🚀 ACTIVATE SUBSCRIPTION NOW
                    </button>

                  </div>
                )}

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
