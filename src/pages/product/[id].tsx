import React, { useState } from 'react'
import { useRouter } from 'next/router'
import Layout from '@/components/layout/Layout'
import Link from 'next/link'
import { useProductStore, useCurrencyStore } from '@/store'
import { useCartStore } from '@/store'
import { useWishlist } from '@/store'

const ProductDetailPage: React.FC = () => {
  const router = useRouter()
  const { id } = router.query
  const { getProductById, products } = useProductStore()
  const { addItem } = useCartStore()
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist()
  const { fmt } = useCurrencyStore()
  const [quantity, setQuantity] = useState(1)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [activeImage, setActiveImage] = useState(0)
  const [added, setAdded] = useState(false)
  const [buyingNow, setBuyingNow] = useState(false)

  const product = id ? getProductById(id as string) : null

  if (router.isFallback || !id) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-gray-100 rounded w-48 mx-auto" />
              <div className="h-4 bg-gray-100 rounded w-32 mx-auto" />
            </div>
          </div>
        </div>
      </Layout>
    )
  }

  if (!product) {
    return (
      <Layout>
        <div className="max-w-screen-xl mx-auto px-6 py-24 text-center">
          <p className="text-xs tracking-[0.4em] text-gray-400 mb-4">NOT FOUND</p>
          <h1 className="text-3xl font-serif font-bold text-black mb-6">This piece is unavailable</h1>
          <Link
            href="/shop"
            className="inline-block border border-black text-black text-xs font-bold tracking-widest px-10 py-4 hover:bg-black hover:text-white transition-colors"
          >
            BROWSE COLLECTION
          </Link>
        </div>
      </Layout>
    )
  }

  const inWishlist = isInWishlist(product.id)
  const allImages = product.images?.length ? product.images : [product.image]
  const formatPrice = fmt

  const handleAddToCart = () => {
    if (product.sizes?.length && !selectedSize) {
      alert('Please select a size')
      return
    }
    if (product.colors?.length && !selectedColor) {
      alert('Please select a color')
      return
    }

    addItem({
      id: `${product.id}-${selectedSize}-${selectedColor}`,
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity,
      image: product.image,
      size: selectedSize || undefined,
      color: selectedColor || undefined,
    })

    setAdded(true)
    setTimeout(() => setAdded(false), 2500)
  }

  const handleBuyNow = () => {
    if (product.sizes?.length && !selectedSize) {
      alert('Please select a size')
      return
    }
    if (product.colors?.length && !selectedColor) {
      alert('Please select a color')
      return
    }
    setBuyingNow(true)
    addItem({
      id: `${product.id}-${selectedSize}-${selectedColor}`,
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity,
      image: product.image,
      size: selectedSize || undefined,
      color: selectedColor || undefined,
    })
    router.push('/checkout')
  }

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4)

  return (
    <Layout>
      {/* Breadcrumb */}
      <div className="max-w-screen-xl mx-auto px-6 pt-6 pb-2">
        <div className="flex items-center gap-2 text-xs text-gray-400 tracking-widest">
          <Link href="/shop" className="hover:text-black transition-colors">SHOP</Link>
          <span>/</span>
          <Link href={`/shop?category=${product.category}`} className="hover:text-black transition-colors uppercase">
            {product.category.replace(/-/g, ' ')}
          </Link>
          <span>/</span>
          <span className="text-black">{product.name.toUpperCase()}</span>
        </div>
      </div>

      {/* Product Layout */}
      <div className="max-w-screen-xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20">

          {/* Images */}
          <div>
            {/* Main Image */}
            <div className="overflow-hidden bg-gray-50 mb-3" style={{ aspectRatio: '3/4' }}>
              <img
                src={allImages[activeImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {/* Thumbnails */}
            {allImages.length > 1 && (
              <div className="flex gap-2">
                {allImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`flex-1 overflow-hidden bg-gray-50 ${
                      activeImage === idx ? 'ring-1 ring-black' : 'opacity-60 hover:opacity-100'
                    } transition-opacity`}
                    style={{ aspectRatio: '3/4' }}
                  >
                    <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="lg:pt-4">
            {product.badge && (
              <span className="inline-block text-[10px] font-bold tracking-widest bg-black text-white px-2 py-1 mb-4">
                {product.badge}
              </span>
            )}

            <h1 className="text-3xl md:text-4xl font-serif font-bold text-black mb-2">
              {product.name}
            </h1>

            {product.rating && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex">
                  {Array(5).fill(0).map((_, i) => (
                    <span key={i} className={`text-sm ${i < Math.round(product.rating!) ? 'text-black' : 'text-gray-200'}`}>★</span>
                  ))}
                </div>
                <span className="text-xs text-gray-500">({product.reviews} reviews)</span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6 pb-6 border-b border-gray-100">
              <span className="text-2xl font-bold text-black">{formatPrice(product.price)}</span>
              {product.originalPrice && (
                <>
                  <span className="text-base text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>
                  <span className="text-xs font-bold text-black bg-gray-100 px-2 py-1">
                    {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-gray-600 leading-relaxed mb-8">{product.description}</p>

            {/* Color */}
            {product.colors && product.colors.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-bold tracking-widest text-black mb-3">
                  COLOR{selectedColor ? `: ${selectedColor.toUpperCase()}` : ''}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-4 py-2 text-xs tracking-widest border transition-colors ${
                        selectedColor === color
                          ? 'border-black bg-black text-white'
                          : 'border-gray-300 text-gray-700 hover:border-black'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-bold tracking-widest text-black">
                    SIZE{selectedSize ? `: ${selectedSize}` : ''}
                  </p>
                  <button className="text-xs text-gray-500 underline underline-offset-2 hover:text-black">
                    Size Guide
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[3rem] px-3 py-2 text-xs tracking-widest border transition-colors ${
                        selectedSize === size
                          ? 'border-black bg-black text-white'
                          : 'border-gray-300 text-gray-700 hover:border-black'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mb-8">
              <p className="text-xs font-bold tracking-widest text-black mb-3">QUANTITY</p>
              <div className="flex items-center border border-gray-300 w-fit">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-3 text-gray-600 hover:text-black hover:bg-gray-50 transition-colors"
                >
                  −
                </button>
                <span className="px-6 py-3 text-sm font-medium border-x border-gray-300 min-w-[3rem] text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-4 py-3 text-gray-600 hover:text-black hover:bg-gray-50 transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col gap-3 mb-8">
              {/* Buy Now — primary CTA */}
              <button
                onClick={handleBuyNow}
                disabled={!product.inStock || buyingNow}
                className={`w-full py-4 text-sm font-bold tracking-widest transition-colors ${
                  product.inStock
                    ? 'bg-luxury-accent text-black hover:bg-yellow-500'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
              >
                {buyingNow ? 'REDIRECTING...' : product.inStock ? 'BUY NOW' : 'SOLD OUT'}
              </button>

              <button
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className={`w-full py-4 text-sm font-bold tracking-widest border transition-colors ${
                  added
                    ? 'border-black bg-black text-white'
                    : product.inStock
                    ? 'border-black text-black hover:bg-black hover:text-white'
                    : 'border-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                {added ? 'ADDED TO BAG ✓' : product.inStock ? 'ADD TO BAG' : 'SOLD OUT'}
              </button>

              <button
                onClick={() => inWishlist ? removeFromWishlist(product.id) : addToWishlist(product.id)}
                className={`w-full py-4 text-sm font-bold tracking-widest border transition-colors ${
                  inWishlist
                    ? 'border-black bg-black text-white'
                    : 'border-gray-300 text-black hover:border-black'
                }`}
              >
                {inWishlist ? '♥ SAVED TO WISHLIST' : '♡ ADD TO WISHLIST'}
              </button>
            </div>

            {/* Details */}
            <div className="border-t border-gray-100 pt-6 space-y-4">
              <div className="flex items-start gap-3">
                <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                </svg>
                <p className="text-xs text-gray-600">Free shipping on orders over ₦50,000</p>
              </div>
              <div className="flex items-start gap-3">
                <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                </svg>
                <p className="text-xs text-gray-600">Custom measurements available — <Link href="/contact" className="underline underline-offset-2 hover:text-black">book a consultation</Link></p>
              </div>
              <div className="flex items-start gap-3">
                <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                </svg>
                <p className="text-xs text-gray-600">Returns accepted within 7 days of delivery</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="max-w-screen-xl mx-auto px-6 py-16 border-t border-gray-100">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs tracking-[0.4em] text-gray-400 mb-1">YOU MAY ALSO LIKE</p>
              <h2 className="text-2xl font-serif font-bold text-black">Complete the Look</h2>
            </div>
            <Link href="/shop" className="text-xs font-bold tracking-widest text-black underline underline-offset-4 hover:opacity-60 hidden md:block">
              VIEW ALL
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {relatedProducts.map((p) => {
              const hoverImg = p.images?.[1]
              return (
                <Link key={p.id} href={`/product/${p.slug || p.id}`} className="group block">
                  <div className="relative overflow-hidden bg-gray-50 mb-3" style={{ aspectRatio: '3/4' }}>
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <h3 className="text-sm font-medium text-gray-900 mb-1 tracking-wide">{p.name}</h3>
                  <span className="text-sm font-bold text-black">{fmt(p.price)}</span>
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </Layout>
  )
}

export default ProductDetailPage
