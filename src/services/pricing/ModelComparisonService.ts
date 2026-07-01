import { ModelComparisonResult } from "../../types/pricing";
import { MODEL_TOKEN_REGISTRY, TokenCostEngine } from "./TokenCostEngine";
import { PricingConverter } from "./PricingConverter";

export class ModelComparisonService {
  /**
   * Generates cost comparisons against all active LLMs side-by-side for a specific token workload profile.
   */
  public static async compareModels(params: {
    monthlyInputTokens: number;
    monthlyOutputTokens: number;
    cachedInputCount?: number;
    targetCurrency: string;
  }): Promise<ModelComparisonResult[]> {
    const { monthlyInputTokens, monthlyOutputTokens, cachedInputCount = 0, targetCurrency } = params;

    const comparisons: ModelComparisonResult[] = [];

    // Let's establish Claude 3.5 Sonnet as the standard baseline to calculate comparative savings differentials
    const baselineCalculated = await TokenCostEngine.calculateCost({
      modelId: "claude-sonnet",
      inputTokens: monthlyInputTokens,
      outputTokens: monthlyOutputTokens,
      cachedTokens: cachedInputCount,
      targetCurrency
    });

    const baselineSpendUSD = baselineCalculated.totalCostUSD;

    for (const [id, meta] of Object.entries(MODEL_TOKEN_REGISTRY)) {
      const pricingCalculated = await TokenCostEngine.calculateCost({
        modelId: id,
        inputTokens: monthlyInputTokens,
        outputTokens: monthlyOutputTokens,
        cachedTokens: cachedInputCount,
        targetCurrency
      });

      const inputCostLocalPerMil = await PricingConverter.convert(meta.inputCostPerMillionUSD, targetCurrency);
      const outputCostLocalPerMil = await PricingConverter.convert(meta.outputCostPerMillionUSD, targetCurrency);

      const estimatedMonthlySpendUSD = pricingCalculated.totalCostUSD;
      const estimatedMonthlySpendLocal = pricingCalculated.localTotalCost;

      const monthlySavingsUSD = Math.max(0, baselineSpendUSD - estimatedMonthlySpendUSD);
      const monthlySavingsLocal = await PricingConverter.convert(monthlySavingsUSD, targetCurrency);

      comparisons.push({
        modelId: id,
        modelName: meta.modelName,
        provider: meta.provider,
        inputCostUSDPerMil: meta.inputCostPerMillionUSD,
        outputCostUSDPerMil: meta.outputCostPerMillionUSD,
        inputCostLocalPerMil,
        outputCostLocalPerMil,
        estimatedMonthlySpendUSD,
        estimatedMonthlySpendLocal,
        monthlySavingsUSD,
        monthlySavingsLocal,
      });
    }

    // Sort by estimated cost descending (most premium to lowest budget option)
    return comparisons.sort((a, b) => b.estimatedMonthlySpendUSD - a.estimatedMonthlySpendUSD);
  }
}
