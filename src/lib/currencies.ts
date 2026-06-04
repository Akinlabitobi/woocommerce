export interface Currency {
  code: string
  symbol: string
  name: string
  flag: string
  locale: string
}

export interface Country {
  name: string
  code: string
  currencyCode: string
  flag: string
}

export const CURRENCIES: Record<string, Currency> = {
  USD: { code: 'USD', symbol: '$',   name: 'US Dollar',           flag: '🇺🇸', locale: 'en-US' },
  GBP: { code: 'GBP', symbol: '£',   name: 'British Pound',       flag: '🇬🇧', locale: 'en-GB' },
  EUR: { code: 'EUR', symbol: '€',   name: 'Euro',                flag: '🇪🇺', locale: 'en-EU' },
  CAD: { code: 'CAD', symbol: 'C$',  name: 'Canadian Dollar',     flag: '🇨🇦', locale: 'en-CA' },
  NGN: { code: 'NGN', symbol: '₦',   name: 'Nigerian Naira',      flag: '🇳🇬', locale: 'en-NG' },
  GHS: { code: 'GHS', symbol: 'GH₵', name: 'Ghanaian Cedi',       flag: '🇬🇭', locale: 'en-GH' },
  ZAR: { code: 'ZAR', symbol: 'R',   name: 'South African Rand',  flag: '🇿🇦', locale: 'en-ZA' },
  KES: { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling',     flag: '🇰🇪', locale: 'en-KE' },
}

// All prices are stored in USD. Rates: 1 USD = X units of currency.
export const EXCHANGE_RATES: Record<string, number> = {
  USD: 1,
  GBP: 0.79,
  EUR: 0.92,
  CAD: 1.38,
  NGN: 1600,
  GHS: 15.8,
  ZAR: 18.6,
  KES: 128,
}

export const COUNTRIES: Country[] = [
  { name: 'United States', code: 'US', currencyCode: 'USD', flag: '🇺🇸' },
  { name: 'United Kingdom', code: 'GB', currencyCode: 'GBP', flag: '🇬🇧' },
  { name: 'Canada',         code: 'CA', currencyCode: 'CAD', flag: '🇨🇦' },
  { name: 'Germany',        code: 'DE', currencyCode: 'EUR', flag: '🇩🇪' },
  { name: 'France',         code: 'FR', currencyCode: 'EUR', flag: '🇫🇷' },
  { name: 'Italy',          code: 'IT', currencyCode: 'EUR', flag: '🇮🇹' },
  { name: 'Spain',          code: 'ES', currencyCode: 'EUR', flag: '🇪🇸' },
  { name: 'Netherlands',    code: 'NL', currencyCode: 'EUR', flag: '🇳🇱' },
  { name: 'Nigeria',        code: 'NG', currencyCode: 'NGN', flag: '🇳🇬' },
  { name: 'Ghana',          code: 'GH', currencyCode: 'GHS', flag: '🇬🇭' },
  { name: 'South Africa',   code: 'ZA', currencyCode: 'ZAR', flag: '🇿🇦' },
  { name: 'Kenya',          code: 'KE', currencyCode: 'KES', flag: '🇰🇪' },
]

// Convert a USD amount to the target currency
export function convertFromUSD(amountUSD: number, toCurrency: string): number {
  const rate = EXCHANGE_RATES[toCurrency] ?? 1
  return amountUSD * rate
}

// Keep old name as alias so existing callers don't break
export const convertFromNGN = convertFromUSD

export function formatCurrency(amountUSD: number, currencyCode: string): string {
  const currency = CURRENCIES[currencyCode]
  if (!currency) return `$${amountUSD.toFixed(2)}`

  const converted = convertFromUSD(amountUSD, currencyCode)
  const decimals = currencyCode === 'NGN' ? 0 : 2

  const formatted = converted.toLocaleString(currency.locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

  return `${currency.symbol}${formatted}`
}
