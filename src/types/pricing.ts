/**
 * Global Multi-Currency and Location-Aware Pricing types
 */

export interface LocationDetectionResult {
  country: string;
  countryCode: string;
  currency: string;
  currencySymbol: string;
  locale: string;
}

export interface CurrencyMetadata {
  code: string;
  symbol: string;
  name: string;
  locale: string;
  precision: number;
}

export interface ExchangeRateResult {
  baseCurrency: string;
  targetCurrency: string;
  rate: number;
  timestamp: number;
}

export interface ExchangeRatesRecord {
  base: string;
  rates: Record<string, number>;
  timestamp: number;
  lastUpdated: string;
}

export interface UserCurrencyPreferences {
  autoDetect: boolean;
  manualCurrencyOverride?: string;
  manualCountryOverride?: string;
}

export interface SubscriptionPlanPricing {
  id: string; // "starter" | "developer" | "pro" | "enterprise"
  name: string;
  basePriceUSD: number;
  features: string[];
}

export interface ModelTokenRates {
  provider: "OpenAI" | "Anthropic" | "Google" | "Mistral";
  modelId: string;
  modelName: string;
  inputCostPerMillionUSD: number;
  outputCostPerMillionUSD: number;
  cacheCostPerMillionUSD?: number;
}

export interface TokenCostResult {
  modelId: string;
  modelName: string;
  provider: string;
  inputCostUSD: number;
  outputCostUSD: number;
  cacheCostUSD: number;
  totalCostUSD: number;
  
  // Localized values
  targetCurrency: string;
  localInputCost: number;
  localOutputCost: number;
  localCacheCost: number;
  localTotalCost: number;
}

export interface ModelComparisonResult {
  modelId: string;
  modelName: string;
  provider: string;
  inputCostUSDPerMil: number;
  outputCostUSDPerMil: number;
  inputCostLocalPerMil: number;
  outputCostLocalPerMil: number;
  
  estimatedMonthlySpendUSD: number;
  estimatedMonthlySpendLocal: number;
  monthlySavingsUSD: number;
  monthlySavingsLocal: number;
}

export interface SavingsCalculatorResult {
  beforeCostUSD: number;
  afterCostUSD: number;
  savingsUSD: number;
  savingsPercent: number;

  beforeCostLocal: number;
  afterCostLocal: number;
  savingsLocal: number;
  targetCurrency: string;
  currencySymbol: string;
  locale: string;
}

export interface CountryMetric {
  countryCode: string;
  countryName: string;
  userCount: number;
  revenueUSD: number;
  revenueLocal: number;
  currencySymbol: string;
  avgSpendUSD: number;
}

export interface GlobalPricingAnalytics {
  totalRevenueUSD: number;
  revenueByCountry: Record<string, number>;
  userCountByCountry: Record<string, number>;
  currencyDistribution: Record<string, number>;
  modelUsageByCountry: Record<string, Record<string, number>>; // e.g., { "IN": { "gpt-4o": 120 } }
}
