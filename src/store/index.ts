import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export { useCartStore, type CartItem } from './cartStore'
export { useProductStore, type Product } from './productStore'
export { useAuthStore } from './authStore'
export { useCurrencyStore } from './currencyStore'

// Wishlist Store (client-side cache, syncs with API when authenticated)
interface WishlistState {
  items: string[] // Product IDs
  addToWishlist: (productId: string) => void
  removeFromWishlist: (productId: string) => void
  isInWishlist: (productId: string) => boolean
  clearWishlist: () => void
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      addToWishlist: (productId: string) => {
        set((state) => ({ items: [...new Set([...state.items, productId])] }))
      },
      removeFromWishlist: (productId: string) => {
        set((state) => ({ items: state.items.filter((id) => id !== productId) }))
      },
      isInWishlist: (productId: string) => get().items.includes(productId),
      clearWishlist: () => set({ items: [] }),
    }),
    { name: 'bykeerah-wishlist', skipHydration: true }
  )
)

// UI Store
interface UIState {
  isCartOpen: boolean
  isMobileMenuOpen: boolean
  setCartOpen: (value: boolean) => void
  setMobileMenuOpen: (value: boolean) => void
  toggleCart: () => void
  toggleMobileMenu: () => void
}

export const useUI = create<UIState>((set) => ({
  isCartOpen: false,
  isMobileMenuOpen: false,
  setCartOpen: (value) => set({ isCartOpen: value }),
  setMobileMenuOpen: (value) => set({ isMobileMenuOpen: value }),
  toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),
  toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
}))
