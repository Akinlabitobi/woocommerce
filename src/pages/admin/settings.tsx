import React, { FC, useEffect, useState } from 'react'
import AdminLayout from '@/components/layout/AdminLayout'
import Link from 'next/link'

const AdminSettingsPage: FC = () => {
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [settings, setSettings] = useState({
    storeName: 'ByKeerah',
    storeEmail: 'hello@bykeerah.com',
    storePhone: '',
    whatsapp: '',
    freeShippingThreshold: 50000,
    shippingCost: 2500,
    taxRate: 0,
    currency: 'NGN',
    bankName: 'First Bank of Nigeria',
    bankAccount: '0123456789',
    bankAccountName: 'ByKeerah Limited',
  })

  useEffect(() => {
    fetch('/api/admin/settings')
      .then(r => r.json())
      .then(d => { if (d.success) setSettings(s => ({ ...s, ...d.data })) })
      .catch(() => {})
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      const data = await res.json()
      if (data.success) {
        setSaved(true)
        setTimeout(() => setSaved(false), 2500)
      } else {
        setError(data.error || 'Failed to save settings.')
      }
    } catch {
      setError('Network error. Please try again.')
    }
    setSaving(false)
  }

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-400 tracking-widest mb-8">
          <Link href="/admin" className="hover:text-black">DASHBOARD</Link>
          <span>/</span>
          <span className="text-black">SETTINGS</span>
        </div>

        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-serif font-bold text-black">Store Settings</h1>
        </div>

        {error && <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

        <form onSubmit={handleSave} className="space-y-8">
          {/* Store Info */}
          <div className="border border-gray-100 p-6">
            <h2 className="text-xs font-bold tracking-widest text-black mb-6">STORE INFORMATION</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { label: 'Store Name', key: 'storeName' },
                { label: 'Store Email', key: 'storeEmail' },
                { label: 'Phone Number', key: 'storePhone' },
                { label: 'WhatsApp', key: 'whatsapp' },
              ].map(({ label, key }) => (
                <div key={key}>
                  <label className="block text-xs font-bold tracking-widest text-gray-600 mb-2">{label.toUpperCase()}</label>
                  <input
                    type="text"
                    value={(settings as any)[key]}
                    onChange={(e) => setSettings((s) => ({ ...s, [key]: e.target.value }))}
                    className="w-full border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Shipping & Pricing */}
          <div className="border border-gray-100 p-6">
            <h2 className="text-xs font-bold tracking-widest text-black mb-6">SHIPPING & PRICING</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold tracking-widest text-gray-600 mb-2">FREE SHIPPING THRESHOLD (₦)</label>
                <input
                  type="number"
                  value={settings.freeShippingThreshold}
                  onChange={(e) => setSettings((s) => ({ ...s, freeShippingThreshold: Number(e.target.value) }))}
                  className="w-full border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs font-bold tracking-widest text-gray-600 mb-2">SHIPPING COST (₦)</label>
                <input
                  type="number"
                  value={settings.shippingCost}
                  onChange={(e) => setSettings((s) => ({ ...s, shippingCost: Number(e.target.value) }))}
                  className="w-full border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs font-bold tracking-widest text-gray-600 mb-2">TAX RATE (%)</label>
                <input
                  type="number"
                  value={settings.taxRate}
                  onChange={(e) => setSettings((s) => ({ ...s, taxRate: Number(e.target.value) }))}
                  className="w-full border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
                />
              </div>
            </div>
          </div>

          {/* Bank Details */}
          <div className="border border-gray-100 p-6">
            <h2 className="text-xs font-bold tracking-widest text-black mb-6">BANK TRANSFER DETAILS</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Bank Name', key: 'bankName' },
                { label: 'Account Number', key: 'bankAccount' },
                { label: 'Account Name', key: 'bankAccountName' },
              ].map(({ label, key }) => (
                <div key={key}>
                  <label className="block text-xs font-bold tracking-widest text-gray-600 mb-2">{label.toUpperCase()}</label>
                  <input
                    type="text"
                    value={(settings as any)[key]}
                    onChange={(e) => setSettings((s) => ({ ...s, [key]: e.target.value }))}
                    className="w-full border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Admin Navigation */}
          <div className="border border-gray-100 p-6">
            <h2 className="text-xs font-bold tracking-widest text-black mb-6">ADMIN NAVIGATION</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'Dashboard', href: '/admin' },
                { label: 'Orders', href: '/admin/orders' },
                { label: 'Products', href: '/admin/products' },
                { label: 'Customers', href: '/admin/customers' },
                { label: 'Staff', href: '/admin/staff' },
                { label: 'Analytics', href: '/admin/analytics' },
                { label: 'Coupons', href: '/admin/coupons' },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="border border-gray-200 px-4 py-3 text-xs font-bold tracking-widest text-center hover:bg-black hover:text-white transition-colors"
                >
                  {link.label.toUpperCase()}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit" disabled={saving}
              className={`px-10 py-4 text-xs font-bold tracking-widest transition-colors disabled:opacity-50 ${
                saved ? 'bg-gray-800 text-white' : 'bg-black text-white hover:bg-gray-800'
              }`}
            >
              {saving ? 'SAVING…' : saved ? 'SAVED ✓' : 'SAVE SETTINGS'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  )
}

export default AdminSettingsPage
