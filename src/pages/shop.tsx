import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Layout from '@/components/layout/Layout'
import { useProductStore, useCartStore, useCurrencyStore, type Product } from '@/store'

const CATEGORIES = [
  { value: '', label: 'ALL' },
  { value: 'gilded-reign', label: 'GILDED REIGN' },
  { value: 'prom-evening', label: 'PROM & EVENING' },
  { value: 'midi', label: 'MIDI DRESSES' },
  { value: 'mini', label: 'MINI DRESSES' },
  { value: 'bridal', label: 'BRIDAL' },
]

function ShopProductCard({ product }: { product: Product }) {
  const [hovered, setHovered] = useState(false)
  const { addItem } = useCartStore()
  const { fmt } = useCurrencyStore()

  const hoverImage = product.images?.[1]
  const formatPrice = fmt

  return (
    <div className="group">
      <Link href={`/product/${product.slug || product.id}`} className="block">
        <div
          className="relative overflow-hidden bg-gray-50 mb-3"
          style={{ aspectRatio: '3/4' }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <img
            src={hovered && hoverImage ? hoverImage : product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {product.badge && (
            <div className="absolute top-3 left-3 bg-black text-white text-[10px] font-bold px-2 py-1 tracking-wider">
              {product.badge}
            </div>
          )}
          {!product.inStock && (
            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
              <span className="text-white text-xs font-bold tracking-widest">SOLD OUT</span>
            </div>
          )}
          <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button
              onClick={(e) => {
                e.preventDefault()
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
              className="w-full bg-white text-black text-[10px] font-bold tracking-widest py-3 hover:bg-black hover:text-white transition-colors"
            >
              QUICK ADD
            </button>
          </div>
        </div>
      </Link>
      <Link href={`/product/${product.slug || product.id}`}>
        <h3 className="text-sm font-medium text-gray-900 mb-1 tracking-wide hover:opacity-60 transition-opacity">{product.name}</h3>
      </Link>
      <div className="flex items-center gap-2">
        <span className="text-sm font-bold text-black">{formatPrice(product.price)}</span>
        {product.originalPrice && (
          <span className="text-xs text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>
        )}
      </div>
      {product.rating && (
        <div className="flex items-center gap-1 mt-1">
          <div className="flex">
            {Array(Math.round(product.rating)).fill(0).map((_, i) => (
              <span key={i} className="text-black text-xs">★</span>
            ))}
          </div>
          <span className="text-xs text-gray-500">({product.reviews})</span>
        </div>
      )}
    </div>
  )
}

const ShopPage: React.FC = () => {
  const router = useRouter()
  const { products, loading } = useProductStore()
  const [selectedCategory, setSelectedCategory] = useState('')
  const [sortBy, setSortBy] = useState('featured')
  const [maxPrice, setMaxPrice] = useState(3000)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterOpen, setFilterOpen] = useState(false)

  useEffect(() => {
    const { collection, category, search, sale } = router.query
    if (collection) setSelectedCategory(collection as string)
    else if (category) setSelectedCategory(category as string)
    if (search) setSearchQuery(search as string)
    if (sale) setSortBy('sale')
  }, [router.query])

  let filtered = products
    .filter((p) => !selectedCategory || p.category === selectedCategory)
    .filter((p) => p.price <= maxPrice)
    .filter((p) =>
      !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase())
    )

  if (sortBy === 'price-low') filtered = [...filtered].sort((a, b) => a.price - b.price)
  else if (sortBy === 'price-high') filtered = [...filtered].sort((a, b) => b.price - a.price)
  else if (sortBy === 'rating') filtered = [...filtered].sort((a, b) => (b.rating || 0) - (a.rating || 0))
  else if (sortBy === 'sale') filtered = filtered.filter((p) => p.originalPrice)

  return (
    <Layout>
      {/* Page Header */}
      <div className="border-b border-gray-100 py-12 text-center">
        <p className="text-xs tracking-[0.4em] text-gray-400 mb-2">
          {selectedCategory
            ? CATEGORIES.find((c) => c.value === selectedCategory)?.label || 'COLLECTION'
            : 'ALL PIECES'}
        </p>
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-black">
          {selectedCategory
            ? CATEGORIES.find((c) => c.value === selectedCategory)?.label || 'Collection'
            : 'Shop All'}
        </h1>
      </div>

      {/* Category Bar */}
      <div className="border-b border-gray-100 bg-white sticky top-[73px] z-40">
        <div className="max-w-screen-xl mx-auto px-6">
          <div className="flex items-center justify-between gap-4 py-4 overflow-x-auto">
            <div className="flex items-center gap-6 flex-shrink-0">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => {
                    setSelectedCategory(cat.value)
                    // Clearing category also clears the sale-only filter
                    if (cat.value === '') setSortBy('featured')
                  }}
                  className={`text-xs font-medium tracking-widest whitespace-nowrap transition-colors ${
                    selectedCategory === cat.value
                      ? 'text-black border-b border-black pb-1'
                      : 'text-gray-500 hover:text-black'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-4 flex-shrink-0">
              <span className="text-xs text-gray-400 hidden md:block">
                {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'}
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-xs tracking-widest border-0 focus:outline-none text-gray-600 bg-transparent cursor-pointer"
              >
                <option value="featured">SORT: FEATURED</option>
                <option value="price-low">PRICE: LOW–HIGH</option>
                <option value="price-high">PRICE: HIGH–LOW</option>
                <option value="rating">TOP RATED</option>
                <option value="sale">SALE</option>
              </select>
              <button
                onClick={() => setFilterOpen(!filterOpen)}
                className="text-xs tracking-widest text-gray-600 hover:text-black flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 4h18M7 8h10M11 12h2M13 16h-2" />
                </svg>
                FILTER
              </button>
            </div>
          </div>

          {/* Filter Panel */}
          {filterOpen && (
            <div className="border-t border-gray-100 py-6 flex flex-wrap gap-8">
              <div>
                <p className="text-xs font-bold tracking-widest text-black mb-3">PRICE</p>
                <input
                  type="range"
                  min={100}
                  max={3000}
                  step={50}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-48"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1 w-48">
                  <span>$100</span>
                  <span>${maxPrice.toLocaleString()}</span>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold tracking-widest text-black mb-3">SEARCH</p>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="border-b border-gray-300 text-sm pb-1 focus:outline-none focus:border-black w-48"
                />
              </div>
              <button
                onClick={() => {
                  setSelectedCategory('')
                  setSortBy('featured')
                  setMaxPrice(3000)
                  setSearchQuery('')
                }}
                className="text-xs tracking-widest text-gray-500 hover:text-black self-end pb-1"
              >
                CLEAR ALL
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-screen-xl mx-auto px-6 py-12">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {Array(8).fill(0).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-100" style={{ aspectRatio: '3/4' }} />
                <div className="h-4 bg-gray-100 rounded mt-3 mb-1 w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {filtered.map((product) => (
              <ShopProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24">
            <p className="text-xs tracking-[0.4em] text-gray-400 mb-4">NO RESULTS</p>
            <p className="text-gray-600 mb-8 text-sm">No pieces match your current filters.</p>
            <button
              onClick={() => { setSelectedCategory(''); setSortBy('featured'); setSearchQuery(''); setMaxPrice(3000) }}
              className="text-xs font-bold tracking-widest border border-black px-8 py-3 hover:bg-black hover:text-white transition-colors"
            >
              CLEAR FILTERS
            </button>
          </div>
        )}
      </div>

      {/* Bottom Banner */}
      <div className="bg-gray-50 py-16 px-6 text-center mt-4">
        <p className="text-xs tracking-[0.4em] text-gray-400 mb-3">MADE FOR YOU</p>
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-black mb-4">
          Can't find what you're looking for?
        </h2>
        <p className="text-sm text-gray-600 max-w-md mx-auto mb-8">
          We offer custom measurements and bespoke creations for the discerning woman.
          Book a consultation and let us design something exclusively for you.
        </p>
        <Link
          href="/contact"
          className="inline-block border border-black text-black text-xs font-bold tracking-widest px-10 py-4 hover:bg-black hover:text-white transition-colors"
        >
          BOOK CONSULTATION
        </Link>
      </div>

      <style jsx global>{`
        select option { background: white; color: black; }
      `}</style>
    </Layout>
  )
}

export default ShopPage
