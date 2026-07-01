import { LocationDetectionResult, UserCurrencyPreferences } from "../../types/pricing";
import { getCurrencyMetadata } from "./CurrencyRegistry";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase";

// Map country code to preferred currency inside our supported group
const COUNTRY_TO_CURRENCY_MAP: Record<string, string> = {
  US: "USD",
  DE: "EUR", FR: "EUR", IT: "EUR", ES: "EUR", NL: "EUR", BE: "EUR", IE: "EUR", AT: "EUR", FI: "EUR", PT: "EUR", GR: "EUR",
  GB: "GBP",
  IN: "INR",
  CA: "CAD",
  AU: "AUD", NZ: "AUD",
  SG: "SGD",
  AE: "AED",
  SA: "SAR",
  JP: "JPY",
  KR: "KRW",
  CN: "CNY", HK: "CNY",
  BR: "BRL",
  ZA: "ZAR",
  MX: "MXN",
};

// Map country code to friendly English name
const COUNTRY_NAME_MAP: Record<string, string> = {
  US: "United States",
  GB: "United Kingdom",
  IN: "India",
  CA: "Canada",
  AU: "Australia",
  SG: "Singapore",
  AE: "United Arab Emirates",
  SA: "Saudi Arabia",
  JP: "Japan",
  KR: "South Korea",
  CN: "China",
  BR: "Brazil",
  ZA: "South Africa",
  MX: "Mexico",
  DE: "Germany",
  FR: "France",
  IT: "Italy",
  ES: "Spain",
  NL: "Netherlands",
  BE: "Belgium",
  IE: "Ireland",
  AT: "Austria",
  FI: "Finland",
  PT: "Portugal",
  GR: "Greece",
};

export class LocationDetectionService {
  private static cachedResult: LocationDetectionResult | null = null;

  /**
   * Primary orchestrator for detecting location following standard priorities:
   * 1. Manual User Overrides (LocalStorage)
   * 2. Synchronized User Profile Settings (Firestore, if logged in)
   * 3. Browser Language Locales (e.g., en-IN)
   * 4. IP Geolocation fetch (Fallback with short timeout)
   * 5. Hardcoded baseline (USD / US)
   */
  public static async detect(
    userId?: string | null,
    manualPrefs?: UserCurrencyPreferences | null
  ): Promise<LocationDetectionResult> {
    // 1. Check Manual Overrides
    if (manualPrefs) {
      if (manualPrefs.manualCountryOverride && manualPrefs.manualCurrencyOverride) {
        return this.buildResult(
          manualPrefs.manualCountryOverride,
          manualPrefs.manualCurrencyOverride,
          "User Manual Override"
        );
      }
    }

    // Try LocalStorage sync for overrides next
    const localOverride = localStorage.getItem("user_currency_preferences");
    if (localOverride) {
      try {
        const parsed: UserCurrencyPreferences = JSON.parse(localOverride);
        if (!parsed.autoDetect && parsed.manualCountryOverride && parsed.manualCurrencyOverride) {
          return this.buildResult(
            parsed.manualCountryOverride,
            parsed.manualCurrencyOverride,
            "Local Storage Override"
          );
        }
      } catch (err) {
        console.warn("Error parsing local overrides", err);
      }
    }

    // 2. Query User Profile in Firestore
    if (userId) {
      try {
        const userRef = doc(db, "users", userId);
        const snapshot = await getDoc(userRef);
        if (snapshot.exists()) {
          const userData = snapshot.data();
          if (userData.countryCode && userData.currency) {
            return this.buildResult(
              userData.countryCode,
              userData.currency,
              "Firestore User Profile"
            );
          }
        }
      } catch (err) {
        console.warn("Unable to fetch user pricing profile from database", err);
      }
    }

    // 3. Browser Locales Evaluation
    const browserLocale = this.detectFromBrowser();
    if (browserLocale) {
      // If we got a direct match on browser locale, let's keep it as a very solid option
      const countryCode = browserLocale.countryCode;
      const currency = COUNTRY_TO_CURRENCY_MAP[countryCode] || "USD";
      // Don't terminate instantly; combine with IP check but keep as fallback
    }

    // 4. IP Geolocation (We call a free public API in parallel with a 2-second timeout)
    const ipResult = await this.detectFromIP();
    if (ipResult) {
      return this.buildResult(ipResult.countryCode, ipResult.currency, "IP Geolocation");
    }

    // If IP fails, use Browser Locale
    if (browserLocale) {
      const countryCode = browserLocale.countryCode;
      const currency = COUNTRY_TO_CURRENCY_MAP[countryCode] || "USD";
      return this.buildResult(countryCode, currency, "Browser Locale");
    }

    // 5. Hard default to USD
    return this.buildResult("US", "USD", "System Default Standard");
  }

  /**
   * Resolves info based on browser languages and timezones.
   */
  private static detectFromBrowser(): { countryCode: string; locale: string } | null {
    try {
      const rawLocale = navigator.language || (navigator.languages && navigator.languages[0]) || "en-US";
      const parts = rawLocale.split("-");
      if (parts.length > 1) {
        const countryCode = parts[1].toUpperCase();
        if (COUNTRY_TO_CURRENCY_MAP[countryCode]) {
          return { countryCode, locale: rawLocale };
        }
      }

      // Timezone resolving fallback for country mapping
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) {
        if (tz.includes("Calcutta") || tz.includes("Kolkata") || tz.startsWith("Asia/Kolkata")) {
          return { countryCode: "IN", locale: "en-IN" };
        } else if (tz.startsWith("Europe/London") || tz.startsWith("Europe/Belfast")) {
          return { countryCode: "GB", locale: "en-GB" };
        } else if (tz.startsWith("Europe/")) {
          return { countryCode: "DE", locale: "de-DE" };
        } else if (tz.startsWith("Australia/")) {
          return { countryCode: "AU", locale: "en-AU" };
        } else if (tz.startsWith("America/Toronto") || tz.startsWith("America/Vancouver")) {
          return { countryCode: "CA", locale: "en-CA" };
        } else if (tz.startsWith("Asia/Singapore")) {
          return { countryCode: "SG", locale: "en-SG" };
        } else if (tz.startsWith("Asia/Tokyo")) {
          return { countryCode: "JP", locale: "ja-JP" };
        } else if (tz.startsWith("Asia/Seoul")) {
          return { countryCode: "KR", locale: "ko-KR" };
        } else if (tz.startsWith("America/Sao_Paulo")) {
          return { countryCode: "BR", locale: "pt-BR" };
        } else if (tz.startsWith("Africa/Johannesburg")) {
          return { countryCode: "ZA", locale: "en-ZA" };
        } else if (tz.startsWith("America/Mexico_City")) {
          return { countryCode: "MX", locale: "es-MX" };
        }
      }
    } catch (e) {
      console.warn("Browser locales resolving issue:", e);
    }
    return null;
  }

  /**
   * Fetch from third party public IP Geolocation systems with robust timeouts and VPN error mitigations.
   */
  private static async detectFromIP(): Promise<{ countryCode: string; currency: string } | null> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2200);

    try {
      const response = await fetch("https://ipapi.co/json/", { signal: controller.signal });
      if (response.ok) {
        const data = await response.json();
        const countryCode = (data.country_code || data.country || "").toUpperCase();
        
        let currency = data.currency || COUNTRY_TO_CURRENCY_MAP[countryCode] || "USD";
        
        // Double-check VPN mismatches
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (tz && data.timezone && tz !== data.timezone) {
          console.info("VPN or Proxy redirection detected: Geolocation timezone mismatch.", {
            ipTz: data.timezone,
            browserTz: tz,
          });
        }

        if (COUNTRY_TO_CURRENCY_MAP[countryCode]) {
          clearTimeout(timeout);
          return { countryCode, currency };
        }
      }
    } catch (e) {
      // Attempt alternative fallback geolocation API if first is blocked/fails
      try {
        const altResponse = await fetch("https://ip-api.com/json/", { signal: controller.signal });
        if (altResponse.ok) {
          const altData = await altResponse.json();
          const countryCode = (altData.countryCode || "").toUpperCase();
          if (countryCode && COUNTRY_TO_CURRENCY_MAP[countryCode]) {
            const currency = COUNTRY_TO_CURRENCY_MAP[countryCode] || "USD";
            clearTimeout(timeout);
            return { countryCode, currency };
          }
        }
      } catch (altEx) {
        // Suppress nested logs
      }
    } finally {
      clearTimeout(timeout);
    }
    return null;
  }

  /**
   * Builds the comprehensive output payload.
   */
  private static buildResult(
    countryCode: string,
    currencyCode: string,
    methodSource: string
  ): LocationDetectionResult {
    const meta = getCurrencyMetadata(currencyCode);
    const countryName = COUNTRY_NAME_MAP[countryCode] || "United States";
    
    // Log resolved values for telemetry/debug (non-obtrusive)
    console.debug(`Location Aware Engine resolved (${countryCode} - ${currencyCode}) via [${methodSource}]`);

    return {
      country: countryName,
      countryCode: countryCode,
      currency: meta.code,
      currencySymbol: meta.symbol,
      locale: meta.locale,
    };
  }
}
