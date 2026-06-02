import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartItem {
  id: string
  productId: string
  name: string
  price: number
  quantity: number
  image: string
  size?: string
  color?: string
}

interface CartState {
  items: CartItem[]
  total: number
  addItem: (item: CartItem) => void
  removeItem: (itemId: string) => void
  updateQuantity: (itemId: string, quantity: number) => void
  clearCart: () => void
  calculateTotal: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      total: 0,

      addItem: (item: CartItem) => {
        set((state) => {
          const existingItem = state.items.find(
            (i) => i.id === item.id
          )
          let updatedItems: CartItem[]
          if (existingItem) {
            updatedItems = state.items.map((i) =>
              i.id === item.id
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            )
          } else {
            updatedItems = [...state.items, item]
          }
          return {
            items: updatedItems,
            total: get().calculateTotal(),
          }
        })
      },

      removeItem: (itemId: string) => {
        set((state) => {
          const updatedItems = state.items.filter((i) => i.id !== itemId)
          return {
            items: updatedItems,
            total: get().calculateTotal(),
          }
        })
      },

      updateQuantity: (itemId: string, quantity: number) => {
        set((state) => {
          if (quantity <= 0) {
            return get().removeItem(itemId) as any
          }
          const updatedItems = state.items.map((i) =>
            i.id === itemId ? { ...i, quantity } : i
          )
          return {
            items: updatedItems,
            total: get().calculateTotal(),
          }
        })
      },

      clearCart: () => {
        set({ items: [], total: 0 })
      },

      calculateTotal: () => {
        const { items } = get()
        return items.reduce((sum, item) => sum + item.price * item.quantity, 0)
      },
    }),
    {
      name: 'cart-storage',
      skipHydration: true,
    }
  )
)
