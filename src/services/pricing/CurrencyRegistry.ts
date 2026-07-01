import { CurrencyMetadata } from "../../types/pricing";

export const CURRENCY_REGISTRY: Record<string, CurrencyMetadata> = {
  USD: {
    code: "USD",
    symbol: "$",
    name: "United States Dollar",
    locale: "en-US",
    precision: 2,
  },
  EUR: {
    code: "EUR",
    symbol: "€",
    name: "Euro",
    locale: "de-DE",
    precision: 2,
  },
  GBP: {
    code: "GBP",
    symbol: "£",
    name: "British Pound",
    locale: "en-GB",
    precision: 2,
  },
  INR: {
    code: "INR",
    symbol: "₹",
    name: "Indian Rupee",
    locale: "en-IN",
    precision: 2,
  },
  CAD: {
    code: "CAD",
    symbol: "CA$",
    name: "Canadian Dollar",
    locale: "en-CA",
    precision: 2,
  },
  AUD: {
    code: "AUD",
    symbol: "A$",
    name: "Australian Dollar",
    locale: "en-AU",
    precision: 2,
  },
  SGD: {
    code: "SGD",
    symbol: "S$",
    name: "Singapore Dollar",
    locale: "en-SG",
    precision: 2,
  },
  AED: {
    code: "AED",
    symbol: "د.إ",
    name: "UAE Dirham",
    locale: "ar-AE",
    precision: 2,
  },
  SAR: {
    code: "SAR",
    symbol: "ر.س",
    name: "Saudi Riyal",
    locale: "ar-SA",
    precision: 2,
  },
  JPY: {
    code: "JPY",
    symbol: "¥",
    name: "Japanese Yen",
    locale: "ja-JP",
    precision: 0,
  },
  KRW: {
    code: "KRW",
    symbol: "₩",
    name: "South Korean Won",
    locale: "ko-KR",
    precision: 0,
  },
  CNY: {
    code: "CNY",
    symbol: "¥",
    name: "Chinese Yuan",
    locale: "zh-CN",
    precision: 2,
  },
  BRL: {
    code: "BRL",
    symbol: "R$",
    name: "Brazilian Real",
    locale: "pt-BR",
    precision: 2,
  },
  ZAR: {
    code: "ZAR",
    symbol: "R",
    name: "South African Rand",
    locale: "en-ZA",
    precision: 2,
  },
  MXN: {
    code: "MXN",
    symbol: "$",
    name: "Mexican Peso",
    locale: "es-MX",
    precision: 2,
  },
};

/**
 * Returns metadata for a supported currency, defaulting to USD if unsupported.
 */
export function getCurrencyMetadata(code: string): CurrencyMetadata {
  const upperCode = code.toUpperCase();
  return CURRENCY_REGISTRY[upperCode] || CURRENCY_REGISTRY.USD;
}

/**
 * Lists all active supported currency ISO codes.
 */
export function getSupportedCurrencies(): CurrencyMetadata[] {
  return Object.values(CURRENCY_REGISTRY);
}

/**
 * Formats a monetary value to the correct local currency representation.
 * Examples: ₹1,25,000, $1,250.00, €1.250,00
 */
export function formatLocalCurrency(value: number, currencyCode: string): string {
  const meta = getCurrencyMetadata(currencyCode);
  try {
    return new Intl.NumberFormat(meta.locale, {
      style: "currency",
      currency: meta.code,
      minimumFractionDigits: meta.precision,
      maximumFractionDigits: meta.precision,
    }).format(value);
  } catch (error) {
    // Elegant manual fallback formatting
    return `${meta.symbol}${value.toFixed(meta.precision)}`;
  }
}
