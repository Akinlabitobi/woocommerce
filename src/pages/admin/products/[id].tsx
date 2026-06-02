import React, { FC, useEffect, useState } from 'react'
import AdminLayout from '@/components/layout/AdminLayout'
import Link from 'next/link'
import { useRouter } from 'next/router'

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom']
const COLORS = ['Black', 'White', 'Ivory', 'Champagne', 'Nude', 'Blush', 'Rose Gold', 'Gold', 'Silver', 'Bronze', 'Red', 'Burgundy', 'Navy', 'Emerald', 'Sage', 'Mauve', 'Midnight', 'Forest Green']

const EditProductPage: FC = () => {
  const router = useRouter()
  const { id } = router.query
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [imageInput, setImageInput] = useState('')

  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    longDescription: '',
    categoryId: '',
    price: '',
    originalPrice: '',
    stock: '',
    sku: '',
    images: [] as string[],
    sizes: [] as string[],
    colors: [] as string[],
    isFeatured: false,
    isNew: false,
    isTrending: false,
  })

  useEffect(() => {
    fetch('/api/categories')
      .then(r => r.json())
      .then(d => { if (d.success) setCategories(d.data) })
  }, [])

  useEffect(() => {
    if (!id) return
    fetch(`/api/products/${id}`)
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          const p = d.data
          setForm({
            name: p.name || '',
            slug: p.slug || '',
            description: p.description || '',
            longDescription: p.longDescription || '',
            categoryId: p.categoryId || '',
            price: p.price?.toString() || '',
            originalPrice: p.originalPrice?.toString() || '',
            stock: p.stock?.toString() || '',
            sku: p.sku || '',
            images: p.images || [],
            sizes: p.sizes || [],
            colors: p.colors || [],
            isFeatured: p.isFeatured || false,
            isNew: p.isNew || false,
            isTrending: p.isTrending || false,
          })
        } else {
          setError('Product not found.')
        }
        setLoading(false)
      })
      .catch(() => { setError('Failed to load product.'); setLoading(false) })
  }, [id])

  const set = (key: string, value: any) => setForm(f => ({ ...f, [key]: value }))

  const toggleArr = (key: 'sizes' | 'colors', val: string) => {
    setForm(f => ({
      ...f,
      [key]: f[key].includes(val) ? f[key].filter(v => v !== val) : [...f[key], val],
    }))
  }

  const addImage = () => {
    const url = imageInput.trim()
    if (url && !form.images.includes(url)) {
      setForm(f => ({ ...f, images: [...f.images, url] }))
      setImageInput('')
    }
  }

  const removeImage = (url: string) =>
    setForm(f => ({ ...f, images: f.images.filter(i => i !== url) }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!form.name || !form.categoryId || !form.price) {
      setError('Name, category, and price are required.')
      return
    }
    setSaving(true)
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          price: parseFloat(form.price),
          originalPrice: form.originalPrice ? parseFloat(form.originalPrice) : null,
          stock: form.stock ? parseInt(form.stock) : 0,
        }),
      })
      const data = await res.json()
      if (data.success) {
        router.push('/admin/products')
      } else {
        setError(data.error || 'Failed to update product.')
      }
    } catch {
      setError('Network error. Please try again.')
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!confirm('Delete this product? This cannot be undone.')) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) {
        router.push('/admin/products')
      } else {
        setError(data.error || 'Failed to delete product.')
        setDeleting(false)
      }
    } catch {
      setError('Network error.')
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="flex items-center justify-center py-24 text-xs tracking-widest text-gray-400">LOADING…</div>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="flex items-center gap-2 text-xs text-gray-400 tracking-widest mb-8">
          <Link href="/admin" className="hover:text-black">DASHBOARD</Link>
          <span>/</span>
          <Link href="/admin/products" className="hover:text-black">PRODUCTS</Link>
          <span>/</span>
          <span className="text-black">EDIT</span>
        </div>

        <div className="flex items-start justify-between mb-8">
          <h1 className="text-2xl font-serif font-bold text-black">Edit Product</h1>
          <button
            type="button" onClick={handleDelete} disabled={deleting}
            className="px-5 py-2.5 border border-red-200 text-red-600 text-xs font-bold tracking-widest hover:bg-red-50 disabled:opacity-50"
          >
            {deleting ? 'DELETING…' : 'DELETE PRODUCT'}
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Info */}
          <div className="border border-gray-100 p-6">
            <h2 className="text-xs font-bold tracking-widest text-black mb-6">BASIC INFORMATION</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold tracking-widest text-gray-600 mb-2">PRODUCT NAME *</label>
                <input
                  type="text" required value={form.name}
                  onChange={e => set('name', e.target.value)}
                  className="w-full border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs font-bold tracking-widest text-gray-600 mb-2">SLUG</label>
                <input
                  type="text" value={form.slug}
                  onChange={e => set('slug', e.target.value)}
                  className="w-full border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold tracking-widest text-gray-600 mb-2">CATEGORY *</label>
                <select
                  required value={form.categoryId}
                  onChange={e => set('categoryId', e.target.value)}
                  className="w-full border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black bg-white"
                >
                  <option value="">Select category…</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold tracking-widest text-gray-600 mb-2">SHORT DESCRIPTION</label>
                <textarea
                  rows={3} value={form.description}
                  onChange={e => set('description', e.target.value)}
                  className="w-full border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black resize-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold tracking-widest text-gray-600 mb-2">FULL DESCRIPTION</label>
                <textarea
                  rows={5} value={form.longDescription}
                  onChange={e => set('longDescription', e.target.value)}
                  className="w-full border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black resize-none"
                />
              </div>
            </div>
          </div>

          {/* Pricing & Stock */}
          <div className="border border-gray-100 p-6">
            <h2 className="text-xs font-bold tracking-widest text-black mb-6">PRICING & STOCK</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: 'PRICE (₦) *', key: 'price', placeholder: '210000' },
                { label: 'ORIGINAL PRICE (₦)', key: 'originalPrice', placeholder: '300000' },
                { label: 'STOCK QTY', key: 'stock', placeholder: '10' },
                { label: 'SKU', key: 'sku', placeholder: 'GR-EE-001' },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label className="block text-xs font-bold tracking-widest text-gray-600 mb-2">{label}</label>
                  <input
                    type={key === 'sku' ? 'text' : 'number'} value={(form as any)[key]}
                    onChange={e => set(key, e.target.value)}
                    className="w-full border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
                    placeholder={placeholder}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Images */}
          <div className="border border-gray-100 p-6">
            <h2 className="text-xs font-bold tracking-widest text-black mb-6">PRODUCT IMAGES</h2>
            <div className="flex gap-3 mb-4">
              <input
                type="url" value={imageInput}
                onChange={e => setImageInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addImage())}
                className="flex-1 border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
                placeholder="https://bykeerah.com/wp-content/uploads/…"
              />
              <button type="button" onClick={addImage}
                className="px-6 py-3 bg-black text-white text-xs font-bold tracking-widest hover:bg-gray-800">
                ADD
              </button>
            </div>
            {form.images.length > 0 && (
              <div className="grid grid-cols-4 gap-3">
                {form.images.map((url, i) => (
                  <div key={i} className="relative group">
                    <img src={url} alt="" className="w-full aspect-square object-cover bg-gray-100" />
                    <button type="button" onClick={() => removeImage(url)}
                      className="absolute top-1 right-1 w-6 h-6 bg-red-600 text-white text-xs rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      ×
                    </button>
                    {i === 0 && <span className="absolute bottom-1 left-1 text-[10px] bg-black text-white px-1">MAIN</span>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sizes & Colors */}
          <div className="border border-gray-100 p-6">
            <h2 className="text-xs font-bold tracking-widest text-black mb-6">SIZES & COLORS</h2>
            <div className="mb-6">
              <p className="text-xs font-bold tracking-widest text-gray-600 mb-3">AVAILABLE SIZES</p>
              <div className="flex flex-wrap gap-2">
                {SIZES.map(s => (
                  <button key={s} type="button" onClick={() => toggleArr('sizes', s)}
                    className={`px-3 py-1.5 text-xs font-bold tracking-wider border transition-colors ${
                      form.sizes.includes(s) ? 'border-black bg-black text-white' : 'border-gray-200 text-gray-600 hover:border-gray-400'
                    }`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-bold tracking-widest text-gray-600 mb-3">AVAILABLE COLORS</p>
              <div className="flex flex-wrap gap-2">
                {COLORS.map(c => (
                  <button key={c} type="button" onClick={() => toggleArr('colors', c)}
                    className={`px-3 py-1.5 text-xs font-bold tracking-wider border transition-colors ${
                      form.colors.includes(c) ? 'border-black bg-black text-white' : 'border-gray-200 text-gray-600 hover:border-gray-400'
                    }`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Flags */}
          <div className="border border-gray-100 p-6">
            <h2 className="text-xs font-bold tracking-widest text-black mb-6">PRODUCT FLAGS</h2>
            <div className="flex gap-8">
              {[
                { key: 'isFeatured', label: 'Featured' },
                { key: 'isNew', label: 'New Arrival' },
                { key: 'isTrending', label: 'Trending' },
              ].map(({ key, label }) => (
                <label key={key} className="flex items-center gap-3 cursor-pointer">
                  <div
                    onClick={() => set(key, !(form as any)[key])}
                    className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${
                      (form as any)[key] ? 'bg-black' : 'bg-gray-200'
                    }`}
                  >
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                      (form as any)[key] ? 'translate-x-5' : 'translate-x-0.5'
                    }`} />
                  </div>
                  <span className="text-sm text-gray-700">{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4">
            <Link href="/admin/products" className="text-xs tracking-widest text-gray-500 hover:text-black">
              CANCEL
            </Link>
            <button
              type="submit" disabled={saving}
              className="px-12 py-4 bg-black text-white text-xs font-bold tracking-widest hover:bg-gray-800 disabled:opacity-50"
            >
              {saving ? 'SAVING…' : 'SAVE CHANGES'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  )
}

export default EditProductPage
