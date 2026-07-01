import { ExchangeRateResult, ExchangeRatesRecord } from "../../types/pricing";
import { doc, getDoc, setDoc, addDoc, collection } from "firebase/firestore";
import { db } from "../../firebase";

// Hardcoded reliable fallback exchange rates in case the client is offline/under deep corporate proxy
export const DEFAULT_FALLBACK_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.78,
  INR: 83.5,
  CAD: 1.37,
  AUD: 1.5,
  SGD: 1.35,
  AED: 3.67,
  SAR: 3.75,
  JPY: 156.4,
  KRW: 1375.0,
  CNY: 7.25,
  BRL: 5.35,
  ZAR: 18.5,
  MXN: 18.2,
};

export class ExchangeRateService {
  private static CACHE_KEY = "global_saas_exchange_rates";
  private static FETCH_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 Hours

  /**
   * Fetches exchange rate for baseCurrency -> targetCurrency
   */
  public static async getExchangeRate(
    targetCurrency: string,
    baseCurrency: string = "USD"
  ): Promise<ExchangeRateResult> {
    const targetUpper = targetCurrency.toUpperCase();
    const baseUpper = baseCurrency.toUpperCase();

    if (baseUpper === targetUpper) {
      return {
        baseCurrency: baseUpper,
        targetCurrency: targetUpper,
        rate: 1.0,
        timestamp: Date.now(),
      };
    }

    try {
      const records = await this.getLatestRates();
      const rate = records.rates[targetUpper];
      const inverseBaseRate = records.rates[baseUpper] || 1.0;
      
      if (!rate) {
        throw new Error(`Currency ${targetUpper} is not found in active Currency Registry.`);
      }

      // Convert via relative ratios in case base is non-USD
      const finalRate = rate / inverseBaseRate;

      return {
        baseCurrency: baseUpper,
        targetCurrency: targetUpper,
        rate: finalRate,
        timestamp: records.timestamp,
      };
    } catch (error) {
      console.warn(`Fallback to offline/local hard defaults for ${targetUpper}:`, error);
      const fallbackTargetRate = DEFAULT_FALLBACK_RATES[targetUpper] || 1.0;
      const fallbackBaseRate = DEFAULT_FALLBACK_RATES[baseUpper] || 1.0;
      const rate = fallbackTargetRate / fallbackBaseRate;

      return {
        baseCurrency: baseUpper,
        targetCurrency: targetUpper,
        rate,
        timestamp: Date.now(),
      };
    }
  }

  /**
   * Orchestrates multi-tiered latest rate synchronization.
   * Priority: Local Storage (if fresh), Firestore (if fresh), External Call, absolute offline fallback
   */
  public static async getLatestRates(): Promise<ExchangeRatesRecord> {
    const now = Date.now();

    // Tier 1: Check LocalStorage representation
    const cachedLocal = localStorage.getItem(this.CACHE_KEY);
    if (cachedLocal) {
      try {
        const record: ExchangeRatesRecord = JSON.parse(cachedLocal);
        if (now - record.timestamp < this.FETCH_INTERVAL_MS) {
          return record;
        }
      } catch (e) {
        // Suppress parsing anomalies
      }
    }

    // Tier 2: Check Firestore database
    try {
      const docRef = doc(db, "exchangeRates", "latest");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const record = docSnap.data() as ExchangeRatesRecord;
        if (now - record.timestamp < this.FETCH_INTERVAL_MS) {
          // Sync to localStorage
          localStorage.setItem(this.CACHE_KEY, JSON.stringify(record));
          return record;
        }
      }
    } catch (err) {
      console.debug("Firestore exchange rates lookup failure, moving to live API", err);
    }

    // Tier 3: Fetch live exchange values via open exchange API
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000); // 4s timeout

      const response = await fetch("https://open.er-api.com/v6/latest/USD", {
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error("HTTP error connecting to exchange rate network");
      }

      const rawData = await response.json();
      clearTimeout(timeout);

      if (rawData.result !== "success" || !rawData.rates) {
        throw new Error("Invalid format returned by Exchange API");
      }

      // Merge public rates with our default list to guarantee compliance for any supported code missing
      const syncedRates: Record<string, number> = { ...DEFAULT_FALLBACK_RATES };
      for (const [code, value] of Object.entries(rawData.rates)) {
        if (DEFAULT_FALLBACK_RATES[code] !== undefined) {
          syncedRates[code] = Number(value);
        }
      }

      const activeRecord: ExchangeRatesRecord = {
        base: "USD",
        rates: syncedRates,
        timestamp: now,
        lastUpdated: new Date().toISOString(),
      };

      // Concurrent Persistence writes
      localStorage.setItem(this.CACHE_KEY, JSON.stringify(activeRecord));
      
      // Save synchronously to Firestore to sharing-level caches
      try {
        await setDoc(doc(db, "exchangeRates", "latest"), activeRecord);
        // Back up to historical rates log collection
        await addDoc(collection(db, "exchange_rates_history"), {
          ...activeRecord,
          timestamp: now,
          createdDate: new Date().toLocaleDateString(),
        });
      } catch (dbErr) {
        console.warn("Unable to log fresh rates back to Firestore rules constraints", dbErr);
      }

      return activeRecord;
    } catch (liveFetchErr) {
      console.error("Live Exchange API failed, attempting historical/local retrieval", liveFetchErr);
      
      // Search localStorage fallback even if expired
      if (cachedLocal) {
        try {
          return JSON.parse(cachedLocal);
        } catch (e) {
          // Continue to defaults
        }
      }

      // Hard baseline fallback definition
      return {
        base: "USD",
        rates: DEFAULT_FALLBACK_RATES,
        timestamp: now,
        lastUpdated: new Date().toISOString(),
      };
    }
  }
}
