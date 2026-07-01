import { SavingsCalculatorResult } from "../../types/pricing";
import { TokenCostEngine } from "./TokenCostEngine";
import { getCurrencyMetadata } from "./CurrencyRegistry";

export class SavingsCalculator {
  /**
   * Calculates actual before vs after ROI models in USD and targets currency localization.
   */
  public static async calculateSavings(params: {
    modelId: string;
    originalInputTokens: number;
    optimizedInputTokens: number;
    outputTokens: number;
    cachedTokensBefore?: number;
    cachedTokensAfter?: number;
    targetCurrency: string;
  }): Promise<SavingsCalculatorResult> {
    const {
      modelId,
      originalInputTokens,
      optimizedInputTokens,
      outputTokens,
      cachedTokensBefore = 0,
      cachedTokensAfter = 0,
      targetCurrency,
    } = params;

    // 1. Calculate cost before optimization
    const original = await TokenCostEngine.calculateCost({
      modelId,
      inputTokens: originalInputTokens,
      outputTokens,
      cachedTokens: cachedTokensBefore,
      targetCurrency,
    });

    // 2. Calculate cost after optimization
    const optimized = await TokenCostEngine.calculateCost({
      modelId,
      inputTokens: optimizedInputTokens,
      outputTokens,
      cachedTokens: cachedTokensAfter,
      targetCurrency,
    });

    const beforeCostUSD = original.totalCostUSD;
    const afterCostUSD = optimized.totalCostUSD;
    const savingsUSD = Math.max(0, beforeCostUSD - afterCostUSD);
    
    const savingsPercent = beforeCostUSD > 0 
      ? (savingsUSD / beforeCostUSD) * 100 
      : 0;

    const beforeCostLocal = original.localTotalCost;
    const afterCostLocal = optimized.localTotalCost;
    const savingsLocal = Math.max(0, beforeCostLocal - afterCostLocal);

    const meta = getCurrencyMetadata(targetCurrency);

    return {
      beforeCostUSD,
      afterCostUSD,
      savingsUSD,
      savingsPercent,

      beforeCostLocal,
      afterCostLocal,
      savingsLocal,
      targetCurrency: meta.code,
      currencySymbol: meta.symbol,
      locale: meta.locale,
    };
  }
}
