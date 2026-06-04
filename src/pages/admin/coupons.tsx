import React, { FC, useEffect, useState } from 'react'
import AdminLayout from '@/components/layout/AdminLayout'
import Link from 'next/link'
const AdminCouponsPage: FC = () => {
  const [coupons, setCoupons] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    code: '', description: '', discountType: 'PERCENTAGE',
    discountValue: '', maxDiscount: '', minPurchase: '', usageLimit: '',
    validFrom: '', validUntil: '',
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchCoupons()
  }, [])

  const fetchCoupons = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/coupons', {})
      const data = await res.json()
      if (data.success) setCoupons(data.data)
    } catch {}
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setSaving(false)
    setShowForm(false)
    setForm({ code: '', description: '', discountType: 'PERCENTAGE', discountValue: '', maxDiscount: '', minPurchase: '', usageLimit: '', validFrom: '', validUntil: '' })
    fetchCoupons()
  }

  const toggleActive = async (coupon: any) => {
    await fetch('/api/admin/coupons', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: coupon.id, isActive: !coupon.isActive }),
    })
    fetchCoupons()
  }

  const deleteCoupon = async (id: string) => {
    if (!confirm('Delete this coupon?')) return
    await fetch(`/api/admin/coupons?id=${id}`, { method: 'DELETE' })
    fetchCoupons()
  }

  return (
    <AdminLayout>
      <div className="bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-8">
            <div>
              <Link href="/admin" className="text-sm text-luxury-accent hover:underline mb-2 block">← Dashboard</Link>
              <h1 className="text-4xl font-serif font-bold text-luxury-dark">Coupons</h1>
            </div>
            <button onClick={() => setShowForm(!showForm)}
              className="px-6 py-3 bg-luxury-accent text-black font-bold rounded-lg hover:bg-opacity-90">
              {showForm ? 'Cancel' : '+ New Coupon'}
            </button>
          </div>

          {showForm && (
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6 space-y-4">
              <h2 className="text-lg font-bold text-luxury-dark">Create Coupon</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Code *</label>
                  <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} required
                    placeholder="SUMMER20"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm uppercase focus:outline-none focus:border-luxury-accent" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Type *</label>
                  <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-luxury-accent">
                    <option value="PERCENTAGE">Percentage</option>
                    <option value="FIXED">Fixed Amount</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Discount Value *</label>
                  <input value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} required type="number"
                    placeholder={form.discountType === 'PERCENTAGE' ? '20' : '5000'}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-luxury-accent" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Min Purchase ($)</label>
                  <input value={form.minPurchase} onChange={(e) => setForm({ ...form, minPurchase: e.target.value })} type="number"
                    placeholder="Optional"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-luxury-accent" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Valid From *</label>
                  <input value={form.validFrom} onChange={(e) => setForm({ ...form, validFrom: e.target.value })} required type="date"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-luxury-accent" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Valid Until *</label>
                  <input value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} required type="date"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-luxury-accent" />
                </div>
              </div>
              <button type="submit" disabled={saving}
                className="px-6 py-2 bg-luxury-dark text-white font-bold rounded-lg hover:bg-gray-800 disabled:opacity-60 text-sm">
                {saving ? 'Creating...' : 'Create Coupon'}
              </button>
            </form>
          )}

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Code</th>
                  <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Discount</th>
                  <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Usage</th>
                  <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Valid Until</th>
                  <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                  <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="p-8 text-center text-gray-500">Loading...</td></tr>
                ) : coupons.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-center text-gray-500">No coupons yet</td></tr>
                ) : coupons.map((coupon) => (
                  <tr key={coupon.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="p-4 font-mono font-bold text-sm">{coupon.code}</td>
                    <td className="p-4 text-sm">
                      {coupon.discountType === 'PERCENTAGE' ? `${coupon.discountValue}%` : `$${coupon.discountValue.toLocaleString()}`}
                    </td>
                    <td className="p-4 text-sm text-gray-600">
                      {coupon.usageCount}{coupon.usageLimit ? `/${coupon.usageLimit}` : ''} used
                    </td>
                    <td className="p-4 text-sm text-gray-600">{new Date(coupon.validUntil).toLocaleDateString()}</td>
                    <td className="p-4">
                      <button onClick={() => toggleActive(coupon)}
                        className={`text-xs font-semibold px-3 py-1 rounded-full ${coupon.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {coupon.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="p-4">
                      <button onClick={() => deleteCoupon(coupon.id)} className="text-xs text-red-600 hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

export default AdminCouponsPage
