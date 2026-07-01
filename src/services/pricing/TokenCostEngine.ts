import { ModelTokenRates, TokenCostResult } from "../../types/pricing";
import { PricingConverter } from "./PricingConverter";

// Global Model standard pricing registry per million tokens (USD)
export const MODEL_TOKEN_REGISTRY: Record<string, ModelTokenRates> = {
  // Anthropic Claude
  "claude-haiku": {
    provider: "Anthropic",
    modelId: "claude-haiku",
    modelName: "Claude 3.5 Haiku",
    inputCostPerMillionUSD: 0.80,
    outputCostPerMillionUSD: 4.00,
    cacheCostPerMillionUSD: 0.08, // Write/read cache pricing average
  },
  "claude-sonnet": {
    provider: "Anthropic",
    modelId: "claude-sonnet",
    modelName: "Claude 3.5 Sonnet",
    inputCostPerMillionUSD: 3.00,
    outputCostPerMillionUSD: 15.00,
    cacheCostPerMillionUSD: 0.30,
  },
  "claude-opus": {
    provider: "Anthropic",
    modelId: "claude-opus",
    modelName: "Claude 3 Opus",
    inputCostPerMillionUSD: 15.00,
    outputCostPerMillionUSD: 75.00,
    cacheCostPerMillionUSD: 1.50,
  },

  // OpenAI
  "gpt-4o": {
    provider: "OpenAI",
    modelId: "gpt-4o",
    modelName: "GPT-4o",
    inputCostPerMillionUSD: 5.00,
    outputCostPerMillionUSD: 15.00,
    cacheCostPerMillionUSD: 2.50, // Half cost for cached input hits
  },
  "gpt-4o-mini": {
    provider: "OpenAI",
    modelId: "gpt-4o-mini",
    modelName: "GPT-4o Mini",
    inputCostPerMillionUSD: 0.150,
    outputCostPerMillionUSD: 0.600,
    cacheCostPerMillionUSD: 0.075,
  },

  // Google Gemini
  "gemini-1.5-flash": {
    provider: "Google",
    modelId: "gemini-1.5-flash",
    modelName: "Gemini 1.5 Flash",
    inputCostPerMillionUSD: 0.075,
    outputCostPerMillionUSD: 0.30,
    cacheCostPerMillionUSD: 0.018,
  },
  "gemini-1.5-pro": {
    provider: "Google",
    modelId: "gemini-1.5-pro",
    modelName: "Gemini 1.5 Pro",
    inputCostPerMillionUSD: 1.25,
    outputCostPerMillionUSD: 5.00,
    cacheCostPerMillionUSD: 0.31,
  },

  // Mistral
  "mistral-large": {
    provider: "Mistral",
    modelId: "mistral-large",
    modelName: "Mistral Large 2",
    inputCostPerMillionUSD: 4.00,
    outputCostPerMillionUSD: 12.00,
    cacheCostPerMillionUSD: 1.0,
  },
  "mistral-codestral": {
    provider: "Mistral",
    modelId: "mistral-codestral",
    modelName: "Codestral",
    inputCostPerMillionUSD: 1.00,
    outputCostPerMillionUSD: 3.00,
    cacheCostPerMillionUSD: 0.25,
  },
};

export class TokenCostEngine {
  /**
   * Calculates detailed token usage costs with support for caching and batch mode.
   * Conceived for multiple providers: OpenAI, Claude, Gemini, Mistral.
   */
  public static async calculateCost(params: {
    modelId: string;
    inputTokens: number;
    outputTokens: number;
    cachedTokens?: number;
    isBatchMode?: boolean;
    targetCurrency: string;
  }): Promise<TokenCostResult> {
    const { modelId, inputTokens, outputTokens, cachedTokens = 0, isBatchMode = false, targetCurrency } = params;
    
    const tokenRate = MODEL_TOKEN_REGISTRY[modelId] || MODEL_TOKEN_REGISTRY["claude-sonnet"];
    
    // Core calculation formula (cost = token_count * cost_per_million / 1,000,000)
    let inputCostUSD = (inputTokens * tokenRate.inputCostPerMillionUSD) / 1000000;
    let outputCostUSD = (outputTokens * tokenRate.outputCostPerMillionUSD) / 1000000;
    
    // Cached inputs typically carry reduced rates or flat storage rates
    const cacheCostUSD = (cachedTokens * (tokenRate.cacheCostPerMillionUSD || (tokenRate.inputCostPerMillionUSD * 0.5))) / 1000000;

    // Apply batch processing discounts if applicable (e.g., standard OpenAI batch jobs receive flat 50% pricing cuts)
    if (isBatchMode) {
      inputCostUSD *= 0.5;
      outputCostUSD *= 0.5;
    }

    const totalCostUSD = inputCostUSD + outputCostUSD + cacheCostUSD;

    // Convert values in real-time utilizing the Pricing Conversion layer
    const localInputCost = await PricingConverter.convert(inputCostUSD, targetCurrency);
    const localOutputCost = await PricingConverter.convert(outputCostUSD, targetCurrency);
    const localCacheCost = await PricingConverter.convert(cacheCostUSD, targetCurrency);
    const localTotalCost = await PricingConverter.convert(totalCostUSD, targetCurrency);

    return {
      modelId,
      modelName: tokenRate.modelName,
      provider: tokenRate.provider,
      inputCostUSD,
      outputCostUSD,
      cacheCostUSD,
      totalCostUSD,
      
      targetCurrency,
      localInputCost,
      localOutputCost,
      localCacheCost,
      localTotalCost
    };
  }

  /**
   * Returns all supported models as list of rates.
   */
  public static getModelsList(): ModelTokenRates[] {
    return Object.values(MODEL_TOKEN_REGISTRY);
  }
}
