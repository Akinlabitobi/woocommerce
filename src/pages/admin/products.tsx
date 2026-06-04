import React, { FC, useEffect, useState } from 'react'
import AdminLayout from '@/components/layout/AdminLayout'
import Link from 'next/link'

const AdminProductsPage: FC = () => {
  const [products, setProducts] = useState<any[]>([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 })
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProducts()
  }, [page])

  const fetchProducts = async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: page.toString(), limit: '20' })
    if (search) params.append('search', search)
    try {
      const res = await fetch(`/api/products?${params}`)
      const data = await res.json()
      if (data.success) { setProducts(data.data); setPagination(data.pagination) }
    } catch {}
    setLoading(false)
  }

  const deleteProduct = async (id: string) => {
    if (!confirm('Delete this product?')) return
    await fetch(`/api/products/${id}`, { method: 'DELETE' })
    fetchProducts()
  }

  return (
    <AdminLayout>
      <div className="bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-8">
            <div>
              <Link href="/admin" className="text-sm text-luxury-accent hover:underline mb-2 block">← Dashboard</Link>
              <h1 className="text-4xl font-serif font-bold text-luxury-dark">Products</h1>
              <p className="text-gray-500 mt-1">{pagination.total} total products</p>
            </div>
            <Link href="/admin/products/new"
              className="px-6 py-3 bg-luxury-accent text-black font-bold rounded-lg hover:bg-opacity-90 transition-all">
              + Add Product
            </Link>
          </div>

          {/* Search */}
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6 flex gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchProducts()}
              placeholder="Search products..."
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-luxury-accent text-sm"
            />
            <button onClick={fetchProducts}
              className="px-6 py-2 bg-luxury-dark text-white font-semibold rounded-lg hover:bg-gray-800 text-sm">
              Search
            </button>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-200 bg-gray-50">
                  <tr>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Product</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Category</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Price</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Stock</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={6} className="p-8 text-center text-gray-500">Loading...</td></tr>
                  ) : products.length === 0 ? (
                    <tr><td colSpan={6} className="p-8 text-center text-gray-500">No products found</td></tr>
                  ) : products.map((product) => (
                    <tr key={product.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {product.images?.[0] && (
                            <img src={product.images[0]} alt={product.name}
                              className="w-10 h-10 object-cover rounded-lg" />
                          )}
                          <div>
                            <p className="font-semibold text-sm text-gray-900">{product.name}</p>
                            <p className="text-xs text-gray-500">{product.sku || product.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-gray-600">{product.category?.name}</td>
                      <td className="p-4">
                        <p className="font-semibold text-sm">${product.price?.toLocaleString()}</p>
                        {product.originalPrice && (
                          <p className="text-xs text-gray-500 line-through">${product.originalPrice?.toLocaleString()}</p>
                        )}
                      </td>
                      <td className="p-4">
                        <span className={`text-sm font-semibold ${product.stock <= 5 ? 'text-red-600' : 'text-green-600'}`}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-1 flex-wrap">
                          {product.isFeatured && <span className="px-2 py-0.5 bg-purple-100 text-purple-800 text-xs rounded-full">Featured</span>}
                          {product.isNew && <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs rounded-full">New</span>}
                          {product.isTrending && <span className="px-2 py-0.5 bg-orange-100 text-orange-800 text-xs rounded-full">Trending</span>}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-3">
                          <Link href={`/admin/products/${product.id}`} className="text-xs text-blue-600 hover:underline">Edit</Link>
                          <button onClick={() => deleteProduct(product.id)} className="text-xs text-red-600 hover:underline">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

export default AdminProductsPage
