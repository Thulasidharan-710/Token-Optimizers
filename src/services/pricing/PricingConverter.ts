import { ExchangeRateService } from "./ExchangeRateService";
import { getCurrencyMetadata } from "./CurrencyRegistry";

export class PricingConverter {
  /**
   * Translates a baseline USD value to the target currency.
   */
  public static async convert(
    amountUSD: number,
    targetCurrency: string,
    roundToOptimal: boolean = false
  ): Promise<number> {
    const targetUpper = targetCurrency.toUpperCase();
    if (targetUpper === "USD") {
      return amountUSD;
    }

    const { rate } = await ExchangeRateService.getExchangeRate(targetUpper, "USD");
    const converted = amountUSD * rate;

    if (roundToOptimal) {
      return this.roundForSaaSBeauty(converted, targetUpper);
    }

    return converted;
  }

  /**
   * Helper function that rounds converted currency values to professional, beauty-bracketed SAAS tiers.
   * e.g., $15 -> ₹1,250 instead of ₹1253.42, or fits standard .99 or zero endings.
   */
  public static roundForSaaSBeauty(amount: number, currency: string): number {
    const meta = getCurrencyMetadata(currency);
    
    // If the currency has no decimals (like Japanese Yen or Korean Won)
    if (meta.precision === 0) {
      if (amount < 100) return Math.round(amount);
      if (amount < 1000) return Math.ceil(amount / 10) * 10; // Round to nearest 10
      if (amount < 50000) return Math.ceil(amount / 100) * 100; // Round to nearest 100
      return Math.ceil(amount / 500) * 500;
    }

    // Standard decimal currencies (INR, EUR, CAD, GBP, etc.)
    if (amount <= 0) return 0;
    if (amount < 5) {
      return Number(amount.toFixed(2));
    }
    if (amount < 50) {
      // E.g., EUR 12.87 -> EUR 12.99 or similar beauty roundings
      const floored = Math.floor(amount);
      return floored + 0.99;
    }
    if (amount < 500) {
      // Round to nearest 5 or 9
      const base = Math.ceil(amount / 5) * 5;
      return base - 0.01; // e.g. 149.99
    }
    
    // Larger enterprise tiers (thousands)
    const base = Math.ceil(amount / 50) * 50;
    return base;
  }

  /**
   * Returns a complete list of beauty-converted pricing structures for subscription plans given a target currency.
   */
  public static async convertSubscriptionPlans(targetCurrency: string, isAnnual: boolean = false) {
    const plansUSD = [
      { id: "free", name: "Starter", baseUSD: 0, desc: "Explore baseline capabilities", features: ["20 Optimizations Per Day", "Basic Token Analysis", "Basic Optimization"] },
      { id: "pro", name: "Developer", baseUSD: 15, desc: "For professional engineering workflows", features: ["Unlimited Optimizations", "Dynamic Advanced Compiler", "Saved Library Registry", "Analytics suite access"] },
      { id: "enterprise", name: "Enterprise", baseUSD: 79, desc: "For large scale workloads & custom rules", features: ["Multi-user seats", "Private ISO certified nodes", "Custom XML dictionaries", "Dedicated 24/7 Account Lead"] }
    ];

    const conversionRate = isAnnual ? 0.8 : 1.0; // 20% discount on annual billing

    return Promise.all(
      plansUSD.map(async (plan) => {
        const adjustedUSD = plan.baseUSD * conversionRate;
        const convertedPrice = await this.convert(adjustedUSD, targetCurrency, true);
        const yearlyTotal = convertedPrice * 12;

        return {
          id: plan.id,
          name: plan.name,
          desc: plan.desc,
          price: convertedPrice,
          yearlyTotal: isAnnual ? yearlyTotal : undefined,
          currency: targetCurrency,
          features: plan.features,
          basePriceUSD: adjustedUSD
        };
      })
    );
  }
}
