export interface Currency {
  code: string
  symbol: string
  name: string
  flag: string
  locale: string
}

export interface Country {
  name: string
  code: string        // ISO 3166-1 alpha-2
  currencyCode: string
  flag: string
}

export const CURRENCIES: Record<string, Currency> = {
  NGN: { code: 'NGN', symbol: '₦', name: 'Nigerian Naira',     flag: '🇳🇬', locale: 'en-NG' },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar',           flag: '🇺🇸', locale: 'en-US' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound',       flag: '🇬🇧', locale: 'en-GB' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro',                flag: '🇪🇺', locale: 'en-EU' },
  CAD: { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar',    flag: '🇨🇦', locale: 'en-CA' },
  GHS: { code: 'GHS', symbol: 'GH₵', name: 'Ghanaian Cedi',    flag: '🇬🇭', locale: 'en-GH' },
  ZAR: { code: 'ZAR', symbol: 'R',  name: 'South African Rand', flag: '🇿🇦', locale: 'en-ZA' },
  KES: { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling',   flag: '🇰🇪', locale: 'en-KE' },
}

// Rates relative to NGN (1 NGN = X foreign currency)
// Approximate mid-market rates — update periodically
export const EXCHANGE_RATES: Record<string, number> = {
  NGN: 1,
  USD: 0.00064,   // 1 NGN ≈ 0.00064 USD  (≈ 1560 NGN/USD)
  GBP: 0.00051,   // 1 NGN ≈ 0.00051 GBP  (≈ 1960 NGN/GBP)
  EUR: 0.00059,   // 1 NGN ≈ 0.00059 EUR  (≈ 1690 NGN/EUR)
  CAD: 0.00088,   // 1 NGN ≈ 0.00088 CAD  (≈ 1140 NGN/CAD)
  GHS: 0.0097,    // 1 NGN ≈ 0.0097 GHS   (≈ 103 NGN/GHS)
  ZAR: 0.012,     // 1 NGN ≈ 0.012 ZAR    (≈ 83 NGN/ZAR)
  KES: 0.082,     // 1 NGN ≈ 0.082 KES    (≈ 12 NGN/KES)
}

export const COUNTRIES: Country[] = [
  { name: 'Nigeria',       code: 'NG', currencyCode: 'NGN', flag: '🇳🇬' },
  { name: 'United States', code: 'US', currencyCode: 'USD', flag: '🇺🇸' },
  { name: 'United Kingdom',code: 'GB', currencyCode: 'GBP', flag: '🇬🇧' },
  { name: 'Canada',        code: 'CA', currencyCode: 'CAD', flag: '🇨🇦' },
  { name: 'Germany',       code: 'DE', currencyCode: 'EUR', flag: '🇩🇪' },
  { name: 'France',        code: 'FR', currencyCode: 'EUR', flag: '🇫🇷' },
  { name: 'Italy',         code: 'IT', currencyCode: 'EUR', flag: '🇮🇹' },
  { name: 'Spain',         code: 'ES', currencyCode: 'EUR', flag: '🇪🇸' },
  { name: 'Netherlands',   code: 'NL', currencyCode: 'EUR', flag: '🇳🇱' },
  { name: 'Ghana',         code: 'GH', currencyCode: 'GHS', flag: '🇬🇭' },
  { name: 'South Africa',  code: 'ZA', currencyCode: 'ZAR', flag: '🇿🇦' },
  { name: 'Kenya',         code: 'KE', currencyCode: 'KES', flag: '🇰🇪' },
]

export function convertFromNGN(amountNGN: number, toCurrency: string): number {
  const rate = EXCHANGE_RATES[toCurrency] ?? 1
  return amountNGN * rate
}

export function formatCurrency(amountNGN: number, currencyCode: string): string {
  const currency = CURRENCIES[currencyCode]
  if (!currency) return `₦${amountNGN.toLocaleString()}`

  const converted = convertFromNGN(amountNGN, currencyCode)

  // For large NGN amounts keep as integer; for small foreign values show 2dp
  const decimals = currencyCode === 'NGN' ? 0 : 2

  const formatted = converted.toLocaleString(currency.locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

  return `${currency.symbol}${formatted}`
}
