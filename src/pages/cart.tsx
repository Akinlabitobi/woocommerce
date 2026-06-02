import React, { FC, useState, useEffect } from 'react'
import Layout from '@/components/layout/Layout'
import Link from 'next/link'
import { useCartStore } from '@/store/cartStore'
import { useCurrencyStore } from '@/store/currencyStore'
import { useProductStore } from '@/store/productStore'

const CartPage: FC = () => {
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])

  // Use selectors so Zustand never returns undefined
  const items = useCartStore((s) => s?.items ?? [])
  const removeItem = useCartStore((s) => s.removeItem)
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const clearCart = useCartStore((s) => s.clearCart)
  const calculateTotal = useCartStore((s) => s.calculateTotal)
  const getProductById = useProductStore((s) => s.getProductById)
  const fmt = useCurrencyStore((s) => s.fmt)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editSize, setEditSize] = useState('')
  const [editColor, setEditColor] = useState('')

  const subtotal = mounted ? calculateTotal() : 0
  const shipping = subtotal >= 50000 ? 0 : 2500
  const total = subtotal + shipping

  const startEdit = (item: any) => {
    setEditingId(item.id)
    setEditSize(item.size || '')
    setEditColor(item.color || '')
  }

  const saveEdit = (item: any) => {
    if (editSize === item.size && editColor === item.color) {
      setEditingId(null)
      return
    }
    const newId = `${item.productId}-${editSize}-${editColor}`
    removeItem(item.id)
    useCartStore.getState().addItem({
      id: newId,
      productId: item.productId,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image,
      size: editSize || undefined,
      color: editColor || undefined,
    })
    setEditingId(null)
  }

  // Show empty state before hydration or when cart is empty
  if (!mounted || items.length === 0) {
    return (
      <Layout>
        <div className="max-w-screen-xl mx-auto px-6 py-24 text-center">
          <p className="text-xs tracking-[0.4em] text-gray-400 mb-4">YOUR BAG</p>
          <h1 className="text-3xl font-serif font-bold text-black mb-4">Your bag is empty</h1>
          <p className="text-gray-500 text-sm mb-10">Add pieces you love and come back to checkout.</p>
          <Link href="/shop"
            className="inline-block border border-black text-black text-xs font-bold tracking-widest px-10 py-4 hover:bg-black hover:text-white transition-colors">
            BROWSE COLLECTION
          </Link>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="max-w-screen-xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs tracking-[0.4em] text-gray-400 mb-1">YOUR BAG</p>
            <h1 className="text-3xl font-serif font-bold text-black">Shopping Cart</h1>
          </div>
          <button
            onClick={clearCart}
            className="text-xs tracking-widest text-gray-400 hover:text-red-500 transition-colors underline underline-offset-2"
          >
            CLEAR ALL
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-0 divide-y divide-gray-100">
            {items.map((item) => {
              const product = getProductById(item.productId)
              const isEditing = editingId === item.id
              const sizes: string[] = product?.sizes ?? []
              const colors: string[] = product?.colors ?? []

              return (
                <div key={item.id} className="flex gap-5 py-6">
                  {/* Product Image */}
                  <Link href={`/product/${item.productId}`} className="flex-shrink-0 block">
                    <div className="w-28 h-36 bg-gray-50 overflow-hidden">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </Link>

                  {/* Item Details */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/product/${item.productId}`}
                            className="text-base font-semibold text-black hover:opacity-60 transition-opacity leading-tight block"
                          >
                            {item.name}
                          </Link>

                          {/* Variant display / inline edit */}
                          {isEditing ? (
                            <div className="mt-3 space-y-3">
                              {sizes.length > 0 && (
                                <div>
                                  <p className="text-[10px] font-bold tracking-widest text-gray-400 mb-1.5">SIZE</p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {sizes.map((s) => (
                                      <button
                                        key={s}
                                        onClick={() => setEditSize(s)}
                                        className={`px-3 py-1.5 text-xs border transition-colors ${
                                          editSize === s
                                            ? 'border-black bg-black text-white'
                                            : 'border-gray-300 text-gray-700 hover:border-black'
                                        }`}
                                      >
                                        {s}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}
                              {colors.length > 0 && (
                                <div>
                                  <p className="text-[10px] font-bold tracking-widest text-gray-400 mb-1.5">COLOR</p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {colors.map((c) => (
                                      <button
                                        key={c}
                                        onClick={() => setEditColor(c)}
                                        className={`px-3 py-1.5 text-xs border transition-colors ${
                                          editColor === c
                                            ? 'border-black bg-black text-white'
                                            : 'border-gray-300 text-gray-700 hover:border-black'
                                        }`}
                                      >
                                        {c}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}
                              <div className="flex gap-2 pt-1">
                                <button
                                  onClick={() => saveEdit(item)}
                                  className="px-4 py-1.5 bg-black text-white text-xs font-bold tracking-widest hover:bg-gray-800 transition-colors"
                                >
                                  SAVE
                                </button>
                                <button
                                  onClick={() => setEditingId(null)}
                                  className="px-4 py-1.5 border border-gray-300 text-xs text-gray-600 hover:border-black transition-colors"
                                >
                                  CANCEL
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="mt-1.5 flex items-center gap-3 flex-wrap">
                              <p className="text-xs text-gray-500">
                                {[item.size && `Size: ${item.size}`, item.color && item.color].filter(Boolean).join(' · ')}
                              </p>
                              {(sizes.length > 0 || colors.length > 0) && (
                                <button
                                  onClick={() => startEdit(item)}
                                  className="text-[10px] font-bold tracking-widest text-gray-400 hover:text-black underline underline-offset-2 transition-colors"
                                >
                                  EDIT
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Remove button */}
                        <button
                          onClick={() => removeItem(item.id)}
                          className="flex-shrink-0 w-7 h-7 flex items-center justify-center text-gray-300 hover:text-black transition-colors"
                          title="Remove item"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    {/* Quantity + Price row */}
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center border border-gray-300">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors"
                        >
                          −
                        </button>
                        <span className="w-10 text-center text-sm font-medium border-x border-gray-300 h-8 flex items-center justify-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors"
                        >
                          +
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-base font-bold text-black">{fmt(item.price * item.quantity)}</p>
                        {item.quantity > 1 && (
                          <p className="text-xs text-gray-400">{fmt(item.price)} each</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-gray-50 p-6 sticky top-24">
              <h2 className="text-sm font-bold tracking-widest text-black mb-6">ORDER SUMMARY</h2>

              <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm text-gray-600">
                    <span className="truncate pr-2">{item.name} ×{item.quantity}</span>
                    <span className="flex-shrink-0 font-medium text-black">{fmt(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span>{fmt(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-green-600 font-semibold' : ''}>{shipping === 0 ? 'FREE' : fmt(shipping)}</span>
                </div>
                {shipping > 0 && (
                  <p className="text-xs text-gray-400">Free shipping on orders over {fmt(50000)}</p>
                )}
              </div>

              <div className="border-t border-gray-300 pt-4 mb-6 flex justify-between items-center">
                <span className="text-sm font-bold tracking-widest">TOTAL</span>
                <span className="text-xl font-bold text-black">{fmt(total)}</span>
              </div>

              <Link
                href="/checkout"
                className="w-full block text-center bg-black text-white text-xs font-bold tracking-widest py-4 hover:bg-gray-800 transition-colors mb-3"
              >
                PROCEED TO CHECKOUT
              </Link>

              <Link
                href="/shop"
                className="w-full block text-center border border-gray-300 text-gray-700 text-xs font-bold tracking-widest py-3 hover:border-black transition-colors"
              >
                CONTINUE SHOPPING
              </Link>

              <div className="mt-6 space-y-1.5 text-center">
                {['Secure & Encrypted Checkout', 'Free Returns Within 7 Days', 'Custom Measurements Available'].map((t) => (
                  <p key={t} className="text-xs text-gray-400">✓ {t}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default CartPage
