import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { formatCurrency, COUNTRIES, type Country } from '@/lib/currencies'

interface CurrencyState {
  currencyCode: string
  country: Country
  fmt: (amountNGN: number) => string
  setCurrency: (code: string) => void
  setCountry: (country: Country) => void
}

const DEFAULT_COUNTRY = COUNTRIES.find((c) => c.code === 'US') ?? COUNTRIES[0]

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set, get) => ({
      currencyCode: 'USD',
      country: DEFAULT_COUNTRY,

      fmt: (amountNGN: number) => formatCurrency(amountNGN, get().currencyCode),

      setCurrency: (code: string) => set({ currencyCode: code }),

      setCountry: (country: Country) =>
        set({ country, currencyCode: country.currencyCode }),
    }),
    { name: 'bykeerah-currency', skipHydration: true }
  )
)
