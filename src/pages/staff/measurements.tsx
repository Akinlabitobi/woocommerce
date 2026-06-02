import React, { FC, useState } from 'react'
import Layout from '@/components/layout/Layout'
import Link from 'next/link'

const StaffMeasurementsPage: FC = () => {
  const [orderId, setOrderId] = useState('')
  const [measurements, setMeasurements] = useState({
    chest: '', waist: '', hips: '', shoulders: '', armLength: '',
    inseam: '', thigh: '', height: '', weight: '', notes: '',
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setMeasurements((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orderId) return
    setSaving(true)
    try {
      const token = localStorage.getItem('auth-storage')
      let authToken = ''
      if (token) { try { authToken = JSON.parse(token)?.state?.token || '' } catch {} }

      await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ customNotes: JSON.stringify(measurements) }),
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {}
    setSaving(false)
  }

  const fields = [
    { name: 'chest', label: 'Chest (cm)' },
    { name: 'waist', label: 'Waist (cm)' },
    { name: 'hips', label: 'Hips (cm)' },
    { name: 'shoulders', label: 'Shoulders (cm)' },
    { name: 'armLength', label: 'Arm Length (cm)' },
    { name: 'inseam', label: 'Inseam (cm)' },
    { name: 'thigh', label: 'Thigh (cm)' },
    { name: 'height', label: 'Height (cm)' },
  ]

  return (
    <Layout>
      <div className="bg-gray-50 min-h-screen">
        <div className="max-w-3xl mx-auto px-4 py-12">
          <Link href="/staff" className="text-sm text-luxury-accent hover:underline mb-4 block">← Staff Portal</Link>
          <h1 className="text-4xl font-serif font-bold text-luxury-dark mb-8">Collect Measurements</h1>

          {saved && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
              Measurements saved to order successfully!
            </div>
          )}

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Order ID *</label>
              <input type="text" value={orderId} onChange={(e) => setOrderId(e.target.value)}
                placeholder="Paste order ID here..."
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-luxury-accent font-mono text-sm" />
            </div>

            <form onSubmit={handleSubmit}>
              <h3 className="font-bold text-gray-700 mb-4">Measurements (in centimeters)</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                {fields.map((field) => (
                  <div key={field.name}>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">{field.label}</label>
                    <input type="number" name={field.name} value={(measurements as any)[field.name]}
                      onChange={handleChange} placeholder="0"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-luxury-accent" />
                  </div>
                ))}
              </div>

              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Additional Notes</label>
                <textarea name="notes" value={measurements.notes} onChange={handleChange}
                  placeholder="Any special notes about fit, preferences, etc."
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-luxury-accent resize-none" />
              </div>

              <button type="submit" disabled={saving || !orderId}
                className="w-full py-3 bg-luxury-dark text-white font-bold rounded-lg hover:bg-gray-800 transition-all disabled:opacity-60">
                {saving ? 'Saving...' : 'Save Measurements to Order'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default StaffMeasurementsPage
