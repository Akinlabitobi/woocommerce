import React, { FC } from 'react'
import Layout from '@/components/layout/Layout'
import Link from 'next/link'
import { useWishlist, useCurrencyStore } from '@/store'
import { useProductStore } from '@/store'
import { useCartStore } from '@/store'

const WishlistPage: FC = () => {
  const { items, removeFromWishlist } = useWishlist()
  const { getProductById } = useProductStore()
  const { addItem } = useCartStore()
  const { fmt } = useCurrencyStore()

  const wishlistProducts = items
    .map((id) => getProductById(id))
    .filter(Boolean) as NonNullable<ReturnType<typeof getProductById>>[]

  return (
    <Layout>
      <div className="max-w-screen-xl mx-auto px-6 py-16">
        {/* Header */}
        <div className="border-b border-gray-100 pb-8 mb-12">
          <p className="text-xs tracking-[0.4em] text-gray-400 mb-2">SAVED PIECES</p>
          <h1 className="text-4xl font-serif font-bold text-black">My Wishlist</h1>
          {wishlistProducts.length > 0 && (
            <p className="text-sm text-gray-500 mt-2">{wishlistProducts.length} {wishlistProducts.length === 1 ? 'item' : 'items'}</p>
          )}
        </div>

        {wishlistProducts.length === 0 ? (
          <div className="text-center py-24">
            <div className="mb-6">
              <svg className="w-12 h-12 mx-auto text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <p className="text-xs tracking-[0.4em] text-gray-400 mb-4">NOTHING SAVED YET</p>
            <p className="text-sm text-gray-600 mb-8 max-w-sm mx-auto">
              Browse our collections and save the pieces that speak to you.
            </p>
            <Link
              href="/shop"
              className="inline-block border border-black text-black text-xs font-bold tracking-widest px-10 py-4 hover:bg-black hover:text-white transition-colors"
            >
              EXPLORE COLLECTION
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {wishlistProducts.map((product) => (
              <div key={product.id} className="group relative">
                {/* Remove Button */}
                <button
                  onClick={() => removeFromWishlist(product.id)}
                  className="absolute top-3 right-3 z-10 w-8 h-8 bg-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-black hover:text-white"
                  title="Remove from wishlist"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <Link href={`/product/${product.slug || product.id}`} className="block">
                  <div className="relative overflow-hidden bg-gray-50 mb-3" style={{ aspectRatio: '3/4' }}>
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    {!product.inStock && (
                      <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                        <span className="text-white text-xs font-bold tracking-widest">SOLD OUT</span>
                      </div>
                    )}
                    {product.badge && (
                      <div className="absolute top-3 left-3 bg-black text-white text-[10px] font-bold px-2 py-1 tracking-wider">
                        {product.badge}
                      </div>
                    )}
                  </div>
                </Link>

                <Link href={`/product/${product.slug || product.id}`}>
                  <h3 className="text-sm font-medium text-gray-900 mb-1 tracking-wide hover:opacity-60 transition-opacity">
                    {product.name}
                  </h3>
                </Link>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm font-bold text-black">{fmt(product.price)}</span>
                  {product.originalPrice && (
                    <span className="text-xs text-gray-400 line-through">{fmt(product.originalPrice)}</span>
                  )}
                </div>
                <button
                  onClick={() => {
                    if (product.inStock) {
                      addItem({
                        id: product.id,
                        productId: product.id,
                        name: product.name,
                        price: product.price,
                        quantity: 1,
                        image: product.image,
                      })
                    }
                  }}
                  disabled={!product.inStock}
                  className="w-full py-3 text-xs font-bold tracking-widest border border-black hover:bg-black hover:text-white transition-colors disabled:border-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
                >
                  {product.inStock ? 'ADD TO BAG' : 'SOLD OUT'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}

export default WishlistPage
