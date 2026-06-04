import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Layout from '@/components/layout/Layout'
import { useCartStore } from '@/store/cartStore'
import { useCurrencyStore } from '@/store/currencyStore'

const PER_PAGE = 40

const CATEGORIES = [
  { value: '', label: 'ALL' },
  { value: 'gilded-reign', label: 'GILDED REIGN' },
  { value: 'prom-evening', label: 'PROM & EVENING' },
  { value: 'midi', label: 'MIDI DRESSES' },
  { value: 'mini', label: 'MINI DRESSES' },
  { value: 'bridal', label: 'BRIDAL' },
  { value: 'accessories', label: 'ACCESSORIES' },
]

interface Product {
  id: string
  name: string
  slug: string
  price: number
  originalPrice?: number
  images: string[]
  rating?: number
  reviewCount?: number
  isFeatured?: boolean
  stock?: number
  category?: { slug: string }
}

function ProductCard({ product }: { product: Product }) {
  const [hovered, setHovered] = useState(false)
  const { addItem } = useCartStore()
  const { fmt } = useCurrencyStore()
  const image = product.images?.[0] || ''
  const hoverImage = product.images?.[1]

  return (
    <div className="group">
      <Link href={`/product/${product.slug || product.id}`} className="block">
        <div
          className="relative overflow-hidden bg-gray-50 mb-3"
          style={{ aspectRatio: '3/4' }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {image ? (
            <img
              src={hovered && hoverImage ? hoverImage : image}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-100">
              <span className="text-gray-300 text-xs tracking-widest">BYKEERAH</span>
            </div>
          )}
          {product.originalPrice && product.originalPrice > product.price && (
            <div className="absolute top-3 left-3 bg-black text-white text-[10px] font-bold px-2 py-1 tracking-wider">
              SALE
            </div>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
              <span className="text-white text-xs font-bold tracking-widest">SOLD OUT</span>
            </div>
          )}
          <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => {
                e.preventDefault()
                if ((product.stock ?? 1) > 0) {
                  addItem({ id: product.id, productId: product.id, name: product.name, price: product.price, quantity: 1, image })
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
        <span className="text-sm font-bold text-black">{fmt(product.price)}</span>
        {product.originalPrice && product.originalPrice > product.price && (
          <span className="text-xs text-gray-400 line-through">{fmt(product.originalPrice)}</span>
        )}
      </div>
      {product.rating && (
        <div className="flex items-center gap-1 mt-1">
          <div className="flex">
            {Array(Math.round(product.rating)).fill(0).map((_, i) => (
              <span key={i} className="text-black text-xs">★</span>
            ))}
          </div>
          <span className="text-xs text-gray-500">({product.reviewCount})</span>
        </div>
      )}
    </div>
  )
}

const ShopPage: React.FC = () => {
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [sortBy, setSortBy] = useState('featured')
  const [maxPrice, setMaxPrice] = useState(3000)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterOpen, setFilterOpen] = useState(false)
  const [page, setPage] = useState(1)

  // Parse URL params on mount
  useEffect(() => {
    const { collection, category, search, sale } = router.query
    if (collection) setSelectedCategory(collection as string)
    else if (category) setSelectedCategory(category as string)
    if (search) setSearchQuery(search as string)
    if (sale) setSortBy('sale')
  }, [router.query])

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PER_PAGE),
      })
      if (selectedCategory) params.set('category', selectedCategory)
      if (searchQuery) params.set('search', searchQuery)
      if (maxPrice < 3000) params.set('maxPrice', String(maxPrice))
      if (sortBy === 'price-low') { params.set('sort', 'price'); params.set('order', 'asc') }
      else if (sortBy === 'price-high') { params.set('sort', 'price'); params.set('order', 'desc') }
      else if (sortBy === 'rating') { params.set('sort', 'rating'); params.set('order', 'desc') }
      else if (sortBy === 'sale') { params.set('maxPrice', '3000') } // sale handled client-side below
      else { params.set('sort', 'createdAt'); params.set('order', 'desc') }

      const res = await fetch(`/api/products?${params}`)
      const data = await res.json()
      if (data.success) {
        let items: Product[] = data.data
        if (sortBy === 'sale') items = items.filter((p) => p.originalPrice && p.originalPrice > p.price)
        setProducts(items)
        setTotal(sortBy === 'sale' ? items.length : data.pagination.total)
        setTotalPages(sortBy === 'sale' ? 1 : data.pagination.totalPages)
      }
    } catch (e) {
      console.error(e)
    }
    setLoading(false)
  }, [page, selectedCategory, sortBy, maxPrice, searchQuery])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const goToPage = (p: number) => {
    setPage(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const resetFilters = () => {
    setSelectedCategory('')
    setSortBy('featured')
    setMaxPrice(3000)
    setSearchQuery('')
    setPage(1)
  }

  return (
    <Layout>
      {/* Page Header */}
      <div className="border-b border-gray-100 py-12 text-center">
        <p className="text-xs tracking-[0.4em] text-gray-400 mb-2">
          {selectedCategory ? CATEGORIES.find((c) => c.value === selectedCategory)?.label || 'COLLECTION' : 'ALL PIECES'}
        </p>
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-black">
          {selectedCategory ? CATEGORIES.find((c) => c.value === selectedCategory)?.label || 'Collection' : 'Shop All'}
        </h1>
      </div>

      {/* Category + Sort Bar */}
      <div className="border-b border-gray-100 bg-white sticky top-[73px] z-40">
        <div className="max-w-screen-xl mx-auto px-6">
          <div className="flex items-center justify-between gap-4 py-4 overflow-x-auto">
            <div className="flex items-center gap-6 flex-shrink-0">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => { setSelectedCategory(cat.value); setPage(1); if (cat.value === '') setSortBy('featured') }}
                  className={`text-xs font-medium tracking-widest whitespace-nowrap transition-colors ${
                    selectedCategory === cat.value ? 'text-black border-b border-black pb-1' : 'text-gray-500 hover:text-black'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-4 flex-shrink-0">
              <span className="text-xs text-gray-400 hidden md:block">
                {loading ? '...' : `${total.toLocaleString()} pieces`}
              </span>
              <select
                value={sortBy}
                onChange={(e) => { setSortBy(e.target.value); setPage(1) }}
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

          {filterOpen && (
            <div className="border-t border-gray-100 py-6 flex flex-wrap gap-8">
              <div>
                <p className="text-xs font-bold tracking-widest text-black mb-3">MAX PRICE</p>
                <input type="range" min={100} max={3000} step={50} value={maxPrice}
                  onChange={(e) => { setMaxPrice(Number(e.target.value)); setPage(1) }} className="w-48" />
                <div className="flex justify-between text-xs text-gray-500 mt-1 w-48">
                  <span>$100</span><span>${maxPrice.toLocaleString()}</span>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold tracking-widest text-black mb-3">SEARCH</p>
                <input type="text" value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setPage(1) }}
                  placeholder="Search products..."
                  className="border-b border-gray-300 text-sm pb-1 focus:outline-none focus:border-black w-48" />
              </div>
              <button onClick={resetFilters}
                className="text-xs tracking-widest text-gray-500 hover:text-black self-end pb-1">
                CLEAR ALL
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Product Grid */}
      <div className="max-w-screen-xl mx-auto px-6 py-12">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
            {Array(PER_PAGE).fill(0).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-100" style={{ aspectRatio: '3/4' }} />
                <div className="h-4 bg-gray-100 rounded mt-3 mb-1 w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24">
            <p className="text-xs tracking-[0.4em] text-gray-400 mb-4">NO RESULTS</p>
            <p className="text-gray-600 mb-8 text-sm">No pieces match your current filters.</p>
            <button onClick={resetFilters}
              className="text-xs font-bold tracking-widest border border-black px-8 py-3 hover:bg-black hover:text-white transition-colors">
              CLEAR FILTERS
            </button>
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="mt-16 flex items-center justify-center gap-2 flex-wrap">
            <button
              onClick={() => goToPage(page - 1)}
              disabled={page === 1}
              className="px-4 py-2 text-xs font-bold tracking-widest border border-gray-300 hover:border-black disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              ← PREV
            </button>

            {/* Page number buttons */}
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
              .reduce<(number | string)[]>((acc, p, idx, arr) => {
                if (idx > 0 && (p as number) - (arr[idx - 1] as number) > 1) acc.push('…')
                acc.push(p)
                return acc
              }, [])
              .map((p, idx) =>
                p === '…' ? (
                  <span key={`ellipsis-${idx}`} className="px-2 text-gray-400 text-xs">…</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => goToPage(p as number)}
                    className={`w-9 h-9 text-xs font-bold transition-colors ${
                      page === p ? 'bg-black text-white' : 'border border-gray-300 text-gray-700 hover:border-black'
                    }`}
                  >
                    {p}
                  </button>
                )
              )}

            <button
              onClick={() => goToPage(page + 1)}
              disabled={page === totalPages}
              className="px-4 py-2 text-xs font-bold tracking-widest border border-gray-300 hover:border-black disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              NEXT →
            </button>

            <p className="w-full text-center text-xs text-gray-400 mt-2">
              Page {page} of {totalPages} — {total.toLocaleString()} pieces total
            </p>
          </div>
        )}
      </div>

      {/* Bottom Banner */}
      <div className="bg-gray-50 py-16 px-6 text-center mt-4">
        <p className="text-xs tracking-[0.4em] text-gray-400 mb-3">MADE FOR YOU</p>
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-black mb-4">
          {"Can't find what you're looking for?"}
        </h2>
        <p className="text-sm text-gray-600 max-w-md mx-auto mb-8">
          We offer custom measurements and bespoke creations. Book a consultation and let us design something exclusively for you.
        </p>
        <Link href="/contact"
          className="inline-block border border-black text-black text-xs font-bold tracking-widest px-10 py-4 hover:bg-black hover:text-white transition-colors">
          BOOK CONSULTATION
        </Link>
      </div>

      <style jsx global>{`select option { background: white; color: black; }`}</style>
    </Layout>
  )
}

export default ShopPage
