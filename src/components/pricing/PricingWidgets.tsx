import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Globe, 
  Coins, 
  Check, 
  ChevronDown, 
  Calculator, 
  TrendingUp, 
  Activity, 
  DollarSign, 
  Zap, 
  Sparkles,
  RefreshCw,
  Sliders,
  BarChart4,
  PieChart,
  MapPin,
  Flame,
  Award,
  BadgeAlert
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart as RechartsPieChart, 
  Pie, 
  Cell,
  Legend,
  AreaChart,
  Area
} from "recharts";
import { getSupportedCurrencies, formatLocalCurrency, CURRENCY_REGISTRY } from "../../services/pricing/CurrencyRegistry";
import { UserPreferencesManager } from "../../services/pricing/UserCurrencyPreferences";
import { LocationDetectionResult, UserCurrencyPreferences, TokenCostResult, ModelComparisonResult } from "../../types/pricing";
import { TokenCostEngine, MODEL_TOKEN_REGISTRY } from "../../services/pricing/TokenCostEngine";
import { ModelComparisonService } from "../../services/pricing/ModelComparisonService";
import { SavingsCalculator } from "../../services/pricing/SavingsCalculator";
import { PricingConverter } from "../../services/pricing/PricingConverter";

// Detailed countries list matching our region registries
export const REGISTERED_COUNTRIES = [
  { code: "US", name: "United States", currency: "USD" },
  { code: "GB", name: "United Kingdom", currency: "GBP" },
  { code: "IN", name: "India", currency: "INR" },
  { code: "CA", name: "Canada", currency: "CAD" },
  { code: "AU", name: "Australia", currency: "AUD" },
  { code: "SG", name: "Singapore", currency: "SGD" },
  { code: "AE", name: "United Arab Emirates", currency: "AED" },
  { code: "SA", name: "Saudi Arabia", currency: "SAR" },
  { code: "JP", name: "Japan", currency: "JPY" },
  { code: "KR", name: "South Korea", currency: "KRW" },
  { code: "CN", name: "China", currency: "CNY" },
  { code: "BR", name: "Brazil", currency: "BRL" },
  { code: "ZA", name: "South Africa", currency: "ZAR" },
  { code: "MX", name: "Mexico", currency: "MXN" },
  { code: "DE", name: "Germany", currency: "EUR" },
  { code: "FR", name: "France", currency: "EUR" },
  { code: "IT", name: "Italy", currency: "EUR" },
  { code: "ES", name: "Spain", currency: "EUR" }
];

interface WidgetProps {
  onPreferencesChanged?: (location: LocationDetectionResult) => void;
  userId?: string | null;
}

// ==========================================
// 1. CURRENCY SELECTOR COMPONENT
// ==========================================
export function CurrencySelector({ onPreferencesChanged, userId }: WidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [prefs, setPrefs] = useState<UserCurrencyPreferences>({ autoDetect: true });
  const [activeLocation, setActiveLocation] = useState<LocationDetectionResult | null>(null);

  useEffect(() => {
    async function loadData() {
      const localPrefs = UserPreferencesManager.getLocalPreferences();
      setPrefs(localPrefs);
      const loc = await UserPreferencesManager.resolveActiveLocation(userId);
      setActiveLocation(loc);
    }
    loadData();
  }, [userId]);

  const handleToggleAuto = async () => {
    const updated = {
      ...prefs,
      autoDetect: !prefs.autoDetect,
      // Clear manual overrides if toggled back to auto
      ...( !prefs.autoDetect ? { manualCurrencyOverride: undefined, manualCountryOverride: undefined } : {} )
    };
    setPrefs(updated);
    await UserPreferencesManager.savePreferences(updated, userId);
    
    const loc = await UserPreferencesManager.resolveActiveLocation(userId);
    setActiveLocation(loc);
    if (onPreferencesChanged) onPreferencesChanged(loc);
  };

  const handleSelectCurrency = async (currCode: string) => {
    // Find a matching country for this currency to keep country & currency in perfect harmony
    const matchingCountry = REGISTERED_COUNTRIES.find(c => c.currency === currCode)?.code || "US";

    const updated: UserCurrencyPreferences = {
      autoDetect: false,
      manualCurrencyOverride: currCode,
      manualCountryOverride: matchingCountry
    };
    setPrefs(updated);
    await UserPreferencesManager.savePreferences(updated, userId);
    
    const loc = await UserPreferencesManager.resolveActiveLocation(userId);
    setActiveLocation(loc);
    setIsOpen(false);
    if (onPreferencesChanged) onPreferencesChanged(loc);
  };

  return (
    <div className="relative inline-block text-left" id="currency-selector-widget">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-2 bg-[#1E293B] hover:bg-slate-850 border border-slate-700/80 hover:border-brand/50 rounded-xl text-xs font-black text-slate-200 transition cursor-pointer shadow-lg outline-none"
        >
          <Coins className="w-4 h-4 text-brand" />
          <span className="font-mono">
            {activeLocation ? `${activeLocation.currency} (${activeLocation.currencySymbol})` : "Loading..."}
          </span>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
        </button>

        {/* Quick auto-detection indicator block */}
        <button
          type="button"
          onClick={handleToggleAuto}
          title={prefs.autoDetect ? "Using automatic GPS/IP delivery localization." : "Click to restore Auto-locale Detection"}
          className={`p-2 rounded-xl border text-xs cursor-pointer transition flex items-center justify-center ${
            prefs.autoDetect 
              ? "bg-brand/10 border-brand/40 text-brand" 
              : "bg-[#1E293B] border-slate-700/80 text-slate-400 hover:text-slate-200"
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span className="ml-1 text-[9px] font-mono font-bold uppercase hidden sm:inline">Auto</span>
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay to catch clicks */}
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 mt-2 w-64 bg-[#1E293B] border border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden focus:outline-none max-h-80 overflow-y-auto"
            >
              <div className="p-2 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                <span className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400 px-2 py-1">
                  Supported Currency Registry
                </span>
              </div>

              <div className="p-1 space-y-0.5">
                {getSupportedCurrencies().map((curr) => {
                  const isActive = activeLocation?.currency === curr.code;
                  return (
                    <button
                      key={curr.code}
                      onClick={() => handleSelectCurrency(curr.code)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-slate-800 transition flex items-center justify-between cursor-pointer ${
                        isActive ? "bg-brand/10 text-brand font-black" : "text-slate-350"
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="text-white font-bold block">{curr.code}</span>
                        <span className="text-[9px] text-slate-500 block truncate">{curr.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono text-xs">
                        <span className="text-slate-400 font-bold">{curr.symbol}</span>
                        {isActive && <Check className="w-3.5 h-3.5 text-brand" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// ==========================================
// 2. COUNTRY SELECTOR COMPONENT
// ==========================================
export function CountrySelector({ onPreferencesChanged, userId }: WidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [prefs, setPrefs] = useState<UserCurrencyPreferences>({ autoDetect: true });
  const [activeLocation, setActiveLocation] = useState<LocationDetectionResult | null>(null);

  useEffect(() => {
    async function loadData() {
      const localPrefs = UserPreferencesManager.getLocalPreferences();
      setPrefs(localPrefs);
      const loc = await UserPreferencesManager.resolveActiveLocation(userId);
      setActiveLocation(loc);
    }
    loadData();
  }, [userId]);

  const handleSelectCountry = async (countryCode: string) => {
    const countryObj = REGISTERED_COUNTRIES.find(c => c.code === countryCode);
    if (!countryObj) return;

    const updated: UserCurrencyPreferences = {
      autoDetect: false,
      manualCountryOverride: countryCode,
      manualCurrencyOverride: countryObj.currency
    };
    setPrefs(updated);
    await UserPreferencesManager.savePreferences(updated, userId);

    const loc = await UserPreferencesManager.resolveActiveLocation(userId);
    setActiveLocation(loc);
    setIsOpen(false);
    if (onPreferencesChanged) onPreferencesChanged(loc);
  };

  return (
    <div className="relative inline-block text-left" id="country-selector-widget">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-[#1E293B] hover:bg-slate-850 border border-slate-700/80 hover:border-brand/50 rounded-xl text-xs font-black text-slate-200 transition cursor-pointer shadow-lg outline-none"
      >
        <MapPin className="w-4 h-4 text-[#A5CF83]" />
        <span>
          {activeLocation ? `${activeLocation.country} (${activeLocation.countryCode})` : "Loading..."}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 mt-2 w-64 bg-[#1E293B] border border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden focus:outline-none max-h-80 overflow-y-auto"
            >
              <div className="p-2 border-b border-slate-800 bg-slate-900/50">
                <span className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400 px-2 py-1">
                  Global Territories Override
                </span>
              </div>

              <div className="p-1 space-y-0.5">
                {REGISTERED_COUNTRIES.map((cty) => {
                  const isActive = activeLocation?.countryCode === cty.code;
                  return (
                    <button
                      key={cty.code}
                      onClick={() => handleSelectCountry(cty.code)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-slate-800 transition flex items-center justify-between cursor-pointer ${
                        isActive ? "bg-emerald-500/10 text-emerald-400 font-black" : "text-slate-350"
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="text-white font-bold block">{cty.name}</span>
                        <span className="text-[9px] text-slate-500 block">Default Currency: {cty.currency}</span>
                      </div>
                      <span className="text-slate-400 font-mono text-xs font-bold uppercase mr-1">
                        {cty.code}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// ==========================================
// 3. PRICING DISPLAY COMPONENT (SaaS Tiers)
// ==========================================
interface PricingDisplayProps {
  activeCurrency: string;
  onNavigateToSignup: () => void;
}

export function PricingDisplay({ activeCurrency, onNavigateToSignup }: PricingDisplayProps) {
  const [plans, setPlans] = useState<any[]>([]);
  const [isAnnual, setIsAnnual] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPlans() {
      setLoading(true);
      const converted = await PricingConverter.convertSubscriptionPlans(activeCurrency, isAnnual);
      setPlans(converted);
      setLoading(false);
    }
    loadPlans();
  }, [activeCurrency, isAnnual]);

  return (
    <div className="space-y-8" id="pricing-plans-suite">
      {/* Annual / Monthly Billing Switcher */}
      <div className="flex items-center justify-center gap-3.5">
        <span className={`text-[11px] font-mono font-bold uppercase transition ${!isAnnual ? "text-white scale-102" : "text-slate-500"}`}>
          Billed Monthly
        </span>
        <button
          type="button"
          onClick={() => setIsAnnual(!isAnnual)}
          className="w-13 h-7 bg-slate-850 border border-slate-705 rounded-full p-1 transition relative cursor-pointer focus:outline-none"
        >
          <div 
            className={`w-5 h-5 rounded-full shadow-md transition-all duration-200 transform ${
              isAnnual ? "translate-x-6 bg-brand" : "translate-x-0 bg-slate-400"
            }`} 
          />
        </button>
        <div className="flex items-center gap-2">
          <span className={`text-[11px] font-mono font-bold uppercase transition ${isAnnual ? "text-brand scale-102" : "text-slate-500"}`}>
            Billed Annually
          </span>
          <span className="bg-brand/15 text-brand text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded-md border border-brand/20 animate-pulse">
            Save 20%
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch pt-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-[#1E293B] border border-slate-800 rounded-3xl p-6 h-96 animate-pulse flex flex-col justify-between" />
          ))
        ) : (
          plans.map((plan) => {
            const isPopular = plan.id === "pro";
            return (
              <div
                key={plan.id}
                className={`border rounded-3xl p-6 flex flex-col justify-between space-y-6 shadow-2xl relative transition hover:-translate-y-1 ${
                  isPopular 
                    ? "bg-[#1E293B] border-brand border-2 scale-102" 
                    : "bg-[#111827]/85 border-slate-800 hover:border-slate-700"
                }`}
              >
                {isPopular && (
                  <div className="absolute top-0 right-6 -translate-y-1/2 bg-brand text-slate-950 font-black text-[9px] uppercase px-3 py-1 rounded-full border border-brand/20 tracking-wider">
                    Most Popular
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400 bg-slate-900/60 px-2.5 py-1 rounded-xl border border-slate-800">
                      {plan.name}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm text-slate-400 leading-relaxed font-sans">{plan.desc}</h4>
                  </div>

                  {/* Dynamic formatted local price */}
                  <div className="flex flex-col">
                    <div className="flex items-baseline gap-1.5 pt-1">
                      <span className="text-3xl font-black text-white font-mono leading-none">
                        {formatLocalCurrency(plan.price, activeCurrency)}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">
                        / {isAnnual ? "mo" : "mo"}
                      </span>
                    </div>
                    {isAnnual && plan.price > 0 && (
                      <span className="text-[10px] font-mono text-brand block pt-1">
                        Billed {formatLocalCurrency(plan.yearlyTotal, activeCurrency)} annually
                      </span>
                    )}
                  </div>

                  <ul className="text-slate-350 text-[11px] space-y-2.5 pt-4 border-t border-slate-800/80 font-sans">
                    {plan.features.map((feature: string, fidx: number) => (
                      <li key={fidx} className="flex items-start gap-2 text-slate-300">
                        <Check className="w-4 h-4 text-brand flex-shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={onNavigateToSignup}
                    className={`w-full py-3 text-center text-xs font-black uppercase tracking-wider rounded-xl transition cursor-pointer ${
                      isPopular
                        ? "bg-brand hover:bg-brand-hover text-slate-900 shadow-lg shadow-brand/10"
                        : "bg-slate-800 hover:bg-slate-700 text-slate-200"
                    }`}
                  >
                    Get Started with {plan.name}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ==========================================
// 4. INTERACTIVE TOKEN COST COMPONENT (Converter & Tables)
// ==========================================
export function TokenCostDisplay({ activeCurrency }: { activeCurrency: string }) {
  const [inputVal, setInputVal] = useState<number>(30000); // 30k input
  const [outputVal, setOutputVal] = useState<number>(15000); // 15k output
  const [cachedVal, setCachedVal] = useState<number>(5000); // 5k cached
  const [isBatch, setIsBatch] = useState<boolean>(false);

  const [comparisons, setComparisons] = useState<ModelComparisonResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function recompute() {
      setLoading(true);
      // Run comparison engine
      const comps = await ModelComparisonService.compareModels({
        monthlyInputTokens: inputVal,
        monthlyOutputTokens: outputVal,
        cachedInputCount: cachedVal,
        targetCurrency: activeCurrency
      });

      // Apply batch discount globally to estimations if checked
      const parsedComps = comps.map(c => {
        if (isBatch) {
          return {
            ...c,
            estimatedMonthlySpendUSD: c.estimatedMonthlySpendUSD * 0.5,
            estimatedMonthlySpendLocal: c.estimatedMonthlySpendLocal * 0.5,
            monthlySavingsUSD: c.monthlySavingsUSD * 0.5,
            monthlySavingsLocal: c.monthlySavingsLocal * 0.5
          };
        }
        return c;
      });

      setComparisons(parsedComps);
      setLoading(false);
    }
    
    // Simple debouncing/reactive recomputing
    recompute();
  }, [inputVal, outputVal, cachedVal, isBatch, activeCurrency]);

  return (
    <div className="bg-[#111827] border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-8 shadow-xl" id="interactive-token-cost-board">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-5">
        <div>
          <h3 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-2">
            <Calculator className="w-5 h-5 text-brand" />
            Interactive Token Cost Engine
          </h3>
          <p className="text-xs text-slate-450 leading-relaxed pt-1">
            Recompute real-time token rates, cached values, and batch triggers translated side-by-side.
          </p>
        </div>

        {/* Batch processing switch */}
        <button
          type="button"
          onClick={() => setIsBatch(!isBatch)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition ${
            isBatch 
              ? "bg-[#A5CF83]/15 border-[#A5CF83]/40 text-[#A5CF83]" 
              : "bg-slate-900 border-slate-800 text-slate-450 hover:bg-slate-850"
          }`}
        >
          <Zap className="w-4 h-4 animate-pulse" />
          <span>Batch mode (50% Off)</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sliders Input Segment */}
        <div className="lg:col-span-5 space-y-6">
          <span className="text-xs font-mono font-black uppercase text-slate-400 tracking-wider block">
            Workload Profile Configuration
          </span>

          {/* Slider 1: Input Tokens */}
          <div className="space-y-2">
            <div className="flex justify-between font-mono text-xs text-slate-300">
              <span>Input Tokens:</span>
              <span className="text-brand font-extrabold">{inputVal.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="1000"
              max="200000"
              step="1000"
              value={inputVal}
              onChange={(e) => setInputVal(Number(e.target.value))}
              className="w-full accent-brand bg-slate-900 h-1.5 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-500 pb-2 border-b border-slate-850">
              <span>1k</span>
              <span>100k</span>
              <span>200k</span>
            </div>
          </div>

          {/* Slider 2: Output Tokens */}
          <div className="space-y-2">
            <div className="flex justify-between font-mono text-xs text-slate-300">
              <span>Output Tokens:</span>
              <span className="text-[#A5CF83] font-extrabold">{outputVal.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="1000"
              max="100000"
              step="1000"
              value={outputVal}
              onChange={(e) => setOutputVal(Number(e.target.value))}
              className="w-full accent-[#A5CF83] bg-slate-900 h-1.5 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-500 pb-2 border-b border-slate-850">
              <span>1k</span>
              <span>50k</span>
              <span>100k</span>
            </div>
          </div>

          {/* Slider 3: Cached tokens */}
          <div className="space-y-2">
            <div className="flex justify-between font-mono text-xs text-slate-300">
              <span>Cached Tokens (Input hit):</span>
              <span className="text-amber-450 font-extrabold">{cachedVal.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="0"
              max="50000"
              step="1000"
              value={cachedVal}
              onChange={(e) => setCachedVal(Number(e.target.value))}
              className="w-full accent-amber-500 bg-slate-900 h-1.5 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-500">
              <span>0 (None)</span>
              <span>25k</span>
              <span>50k (Heavy reuse)</span>
            </div>
          </div>
        </div>

        {/* Model Results Table Segment */}
        <div className="lg:col-span-7 space-y-4">
          <span className="text-xs font-mono font-black uppercase text-slate-400 tracking-wider block">
            Localized Comparative Model Tariffs
          </span>

          <div className="bg-[#1E293B] border border-slate-800 rounded-2xl overflow-hidden shadow-inner">
            <table className="w-full text-left font-mono text-[11px] leading-normal">
              <thead>
                <tr className="bg-slate-900/60 border-b border-slate-850 text-slate-400 font-bold">
                  <th className="p-3">Model</th>
                  <th className="p-3 text-right">In/Out (per Million)</th>
                  <th className="p-3 text-right">Total Local Pay</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="p-3 h-10 w-24 bg-slate-800/20" />
                      <td className="p-3 h-10 w-24 bg-slate-800/10 text-right" />
                      <td className="p-3 h-10 w-24 bg-slate-800/30 text-right" />
                    </tr>
                  ))
                ) : (
                  comparisons.map((c) => {
                    const registryDetails = MODEL_TOKEN_REGISTRY[c.modelId];
                    return (
                      <tr key={c.modelId} className="hover:bg-slate-800/40 transition">
                        <td className="p-3">
                          <span className="text-white font-extrabold block">{c.modelName}</span>
                          <span className="text-[9px] text-slate-505 block font-bold text-slate-400">{c.provider}</span>
                        </td>
                        <td className="p-3 text-right font-mono text-slate-300">
                          <span className="block font-bold">
                            {formatLocalCurrency(c.inputCostLocalPerMil, activeCurrency)}
                          </span>
                          <span className="block text-[9px] text-slate-500">
                            {formatLocalCurrency(c.outputCostLocalPerMil, activeCurrency)}
                          </span>
                        </td>
                        <td className="p-3 text-right text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-[#A5CF83] font-extrabold text-sm font-mono">
                          {formatLocalCurrency(c.estimatedMonthlySpendLocal, activeCurrency)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 5. SAVINGS DISPLAY COMPONENT (ROI & Before/After)
// ==========================================
export function SavingsDisplay({ activeCurrency }: { activeCurrency: string }) {
  const [beforePrice, setBeforePrice] = useState(128.45);
  const [afterPrice, setAfterPrice] = useState(48.50);
  const [savingsMeta, setSavingsMeta] = useState<any>(null);

  useEffect(() => {
    async function calculate() {
      // Apply PricingConverter conversion to custom savings cases
      const convBefore = await PricingConverter.convert(beforePrice, activeCurrency);
      const convAfter = await PricingConverter.convert(afterPrice, activeCurrency);
      const savingVal = Math.max(0, convBefore - convAfter);
      const prc = convBefore > 0 ? (savingVal / convBefore) * 100 : 0;

      setSavingsMeta({
        before: convBefore,
        after: convAfter,
        saved: savingVal,
        percent: prc
      });
    }
    calculate();
  }, [beforePrice, afterPrice, activeCurrency]);

  return (
    <div className="bg-[#1E293B] border border-slate-705 rounded-3xl p-6 shadow-xl relative overflow-hidden" id="savings-display-widget">
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#A5CF83]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <span className="text-xs font-mono font-black uppercase text-slate-400 tracking-wider">
          Compacted Prompt ROI Savings Diagnostic
        </span>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-[#A5CF83] rounded-full animate-ping" />
          <span className="text-[10px] font-mono font-bold text-slate-300">Live Calibration active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-8 items-center">
        {/* Before */}
        <div className="bg-[#111827]/70 p-4 border border-slate-800 rounded-2xl relative">
          <span className="text-[9px] font-mono uppercase text-slate-500 font-bold block">
            Baseline Prompts Cost (USD $128.45)
          </span>
          <span className="text-2xl font-black text-rose-400 font-mono block pt-1">
            {savingsMeta ? formatLocalCurrency(savingsMeta.before, activeCurrency) : "..."}
          </span>
          <span className="text-[9.5px] text-slate-450 block font-mono">Original raw footprint</span>
        </div>

        {/* Symbol bridge */}
        <div className="text-center flex flex-col justify-center items-center">
          <div className="p-2.5 bg-brand/10 border border-brand/20 text-brand rounded-full inline-flex font-mono text-xs font-black animate-pulse">
            {savingsMeta ? `${savingsMeta.percent.toFixed(0)}% OPTIMIZED` : "..."}
          </div>
        </div>

        {/* After */}
        <div className="bg-slate-900/40 p-4 border border-brand/35 rounded-2xl relative">
          <div className="absolute top-1.5 right-2 bg-brand text-slate-950 text-[7px] font-black font-mono px-1.5 py-0.5 rounded uppercase leading-none">
            COMPRESSED
          </div>
          <span className="text-[9px] font-mono uppercase text-slate-500 font-bold block">
            Polished Cost (USD $48.50)
          </span>
          <span className="text-2xl font-black text-[#A5CF83] font-mono block pt-1">
            {savingsMeta ? formatLocalCurrency(savingsMeta.after, activeCurrency) : "..."}
          </span>
          <span className="text-[9.5px] text-brand block font-mono">Redundancies stripped out</span>
        </div>
      </div>

      <div className="flex justify-between items-center bg-[#0F172A]/85 p-3.5 rounded-xl border border-slate-850 font-mono text-xs">
        <span className="text-slate-400">Net Localized Savings Amount:</span>
        <span className="text-[#A5CF83] font-black text-sm">
          {savingsMeta ? formatLocalCurrency(savingsMeta.saved, activeCurrency) : "..."}
        </span>
      </div>
    </div>
  );
}

// ==========================================
// 6. REVENUE & GLOBAL DISTRIBUTION DASHBOARD
// ==========================================
export function RevenueDashboard({ activeCurrency }: { activeCurrency: string }) {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<any>(null);

  // Load analytical distributions on mount or currency change
  useEffect(() => {
    async function buildAnalytics() {
      setLoading(true);
      // Simulate real, mathematically structured metrics representing an enterprise SaaS portfolio
      const mockBaselineUSD = {
        totalRevenue: 2850000,
        averageAnnualSpend: 15400,
        distribution: [
          { country: "United States", code: "US", users: 1200, revUSD: 1450000 },
          { country: "India", code: "IN", users: 2400, revUSD: 520000 },
          { country: "United Kingdom", code: "GB", users: 450, revUSD: 310000 },
          { country: "Canada", code: "CA", users: 380, revUSD: 240000 },
          { country: "Australia", code: "AU", users: 210, revUSD: 180000 },
          { country: "Japan", code: "JP", users: 220, revUSD: 150000 }
        ],
        modelPruningWeights: [
          { name: "Claude Sonnet", count: 45000 },
          { name: "GPT-4o", count: 32000 },
          { name: "Gemini Pro", count: 18000 },
          { name: "Claude Haiku", count: 24000 }
        ]
      };

      // Convert global values to localized currency on the fly
      const totalRevConverted = await PricingConverter.convert(mockBaselineUSD.totalRevenue, activeCurrency);
      const avgSpendConverted = await PricingConverter.convert(mockBaselineUSD.averageAnnualSpend, activeCurrency);

      const localizedGeoDistribution = await Promise.all(
        mockBaselineUSD.distribution.map(async (item) => {
          const revConverted = await PricingConverter.convert(item.revUSD, activeCurrency);
          const meta = CURRENCY_REGISTRY[activeCurrency] || CURRENCY_REGISTRY.USD;
          return {
            ...item,
            revenueLocal: revConverted,
            currencySymbol: meta.symbol
          };
        })
      );

      setStats({
        totalRevenueLocal: totalRevConverted,
        averageAnnualSpendLocal: avgSpendConverted,
        distribution: localizedGeoDistribution,
        modelPruningWeights: mockBaselineUSD.modelPruningWeights
      });
      setLoading(false);
    }
    buildAnalytics();
  }, [activeCurrency]);

  const COLORS = ["#A5CF83", "#ECB65F", "#818CF8", "#38BDF8", "#F472B6", "#A78BFA"];

  return (
    <div className="space-y-8" id="revenue-analytics-dashboard">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* KPI Card 1: Localized portfolio revenue */}
        <div className="bg-[#111827] border border-slate-800 rounded-3xl p-6 text-center space-y-2 flex flex-col justify-center">
          <span className="text-[10px] font-mono font-black uppercase text-slate-500 tracking-widest block">
            Annualized Local Portfolio Volume (ARR)
          </span>
          <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#A5CF83] via-white to-brand font-mono block">
            {stats ? formatLocalCurrency(stats.totalRevenueLocal, activeCurrency) : "..."}
          </span>
          <span className="text-[9px] font-mono text-slate-400 block pt-1 uppercase">
            Derived ARR across globally optimized nodes
          </span>
        </div>

        {/* KPI Card 2: Average account contract value */}
        <div className="bg-[#111827] border border-slate-800 rounded-3xl p-6 text-center space-y-2 flex flex-col justify-center">
          <span className="text-[10px] font-mono font-black uppercase text-slate-500 tracking-widest block">
            Average Account Contract Value (ACV)
          </span>
          <span className="text-3xl font-black text-white font-mono block">
            {stats ? formatLocalCurrency(stats.averageAnnualSpendLocal, activeCurrency) : "..."}
          </span>
          <span className="text-[9px] font-mono text-slate-400 block pt-1 uppercase">
            Mean billing size in regional territory
          </span>
        </div>

        {/* KPI Card 3: Global footprint countries */}
        <div className="bg-[#111827] border border-slate-800 rounded-3xl p-6 text-center space-y-2 flex flex-col justify-center col-span-1 md:col-span-2 lg:col-span-1">
          <span className="text-[10px] font-mono font-black uppercase text-slate-500 tracking-widest block">
            Global Active Geolocation footprints
          </span>
          <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-[#A5CF83] font-mono block">
            6 primary markets
          </span>
          <span className="text-[9px] font-mono text-slate-400 block pt-1 uppercase">
            18 active secondary territories logged
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Geo Distribution Bar Chart (7 columns) */}
        <div className="lg:col-span-7 bg-[#1E293B] border border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
          <div className="pb-4">
            <h4 className="text-xs font-mono font-black text-white uppercase tracking-wider flex items-center gap-1.5">
              <BarChart4 className="w-4 h-4 text-brand" />
              SaaS Portfolio Revenue Split by Country
            </h4>
          </div>

          <div className="h-64 mt-4 select-none">
            {stats ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.distribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="code" stroke="#94A3B8" fontSize={11} fontStyle="bold" />
                  <YAxis stroke="#94A3B8" fontSize={10} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#111827", borderColor: "#334155", borderRadius: "12px", fontSize: "11px", color: "#F8FAFC" }}
                    labelStyle={{ fontWeight: "bold" }}
                  />
                  <Bar dataKey="revenueLocal" name={`Revenue ARR (${activeCurrency})`} fill="#A5CF83" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 font-mono text-xs">
                Analyzing geographic ARR datasets...
              </div>
            )}
          </div>
        </div>

        {/* Pie representation of User density by country (5 columns) */}
        <div className="lg:col-span-5 bg-[#1E293B] border border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
          <div className="pb-4">
            <h4 className="text-xs font-mono font-black text-white uppercase tracking-wider flex items-center gap-1.5">
              <PieChart className="w-4 h-4 text-brand" />
              User density Allocation ratio
            </h4>
          </div>

          <div className="h-64 mt-4 relative select-none">
            {stats ? (
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={stats.distribution}
                    dataKey="users"
                    nameKey="country"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    style={{ fontSize: "7.5px", fontWeight: "bold", fill: "#fff" }}
                  >
                    {stats.distribution.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#111827", borderColor: "#334155", borderRadius: "12px", fontSize: "11px", color: "#F8FAFC" }}
                  />
                </RechartsPieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 font-mono text-xs">
                Rendering density projections...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
