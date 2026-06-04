import React, { FC, useState, useEffect } from 'react'
import Layout from '@/components/layout/Layout'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useAuthStore } from '@/store/authStore'
import { useCurrencyStore } from '@/store/currencyStore'

const FABRICS = [
  'Silk', 'Lace', 'Organza', 'Chiffon', 'Satin', 'Velvet',
  'Tulle', 'Brocade', 'Ankara', 'Aso-Oke', 'George', 'Custom / Other',
]

const COLORS = [
  'Ivory', 'White', 'Champagne', 'Blush Pink', 'Rose Gold', 'Gold',
  'Silver', 'Black', 'Navy Blue', 'Emerald Green', 'Burgundy', 'Red',
  'Midnight Blue', 'Dusty Pink', 'Sage', 'Mauve', 'Custom / Other',
]

const STAGES = [
  { id: 1, icon: '📋', label: 'Choose Design' },
  { id: 2, icon: '📐', label: 'Measurements' },
  { id: 3, icon: '👗', label: 'Review & Submit' },
]

interface MeasurementForm {
  chest: string; waist: string; hips: string; shoulder: string
  armLength: string; dressLength: string; bustPoint: string; notes: string
}

const CustomOrderPage: FC = () => {
  const router = useRouter()
  const { user, isAuthenticated, token } = useAuthStore()
  const { fmt } = useCurrencyStore()

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [savedMeasurements, setSavedMeasurements] = useState<any[]>([])
  const [useSaved, setUseSaved] = useState(false)

  const [form, setForm] = useState({
    designName: '',
    fabricType: '',
    fabricColor: '',
    designNotes: '',
    whatsapp: (user as any)?.whatsapp || '',
    phone: (user as any)?.phone || '',
    email: (user as any)?.email || '',
    shippingAddress: { street: '', city: '', state: '', country: 'Nigeria' },
  })

  const [measurements, setMeasurements] = useState<MeasurementForm>({
    chest: '', waist: '', hips: '', shoulder: '',
    armLength: '', dressLength: '', bustPoint: '', notes: '',
  })

  const [selectedSavedId, setSelectedSavedId] = useState('')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login?redirect=/custom-order')
      return
    }
    fetchSavedMeasurements()
  }, [isAuthenticated])

  const fetchSavedMeasurements = async () => {
    try {
      const res = await fetch('/api/measurements', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setSavedMeasurements(data.data)
    } catch {}
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleMeasurementChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setMeasurements((prev) => ({ ...prev, [name]: value }))
  }

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, shippingAddress: { ...prev.shippingAddress, [name]: value } }))
  }

  const submitOrder = async () => {
    setLoading(true)
    setError('')
    try {
      const body: any = {
        designName: form.designName,
        fabricType: form.fabricType,
        fabricColor: form.fabricColor,
        designNotes: form.designNotes,
        email: form.email,
        phone: form.phone,
        whatsapp: form.whatsapp,
        shippingAddress: form.shippingAddress,
      }

      if (useSaved && selectedSavedId) {
        body.measurementId = selectedSavedId
      } else {
        body.customMeasurements = measurements
      }

      const res = await fetch('/api/custom-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error || 'Failed to submit')

      router.push(`/custom-order/track/${data.data.id}?new=1`)
    } catch (err: any) {
      setError(err.message)
    }
    setLoading(false)
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-6 py-16">

        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-xs tracking-[0.4em] text-gray-400 mb-2">BESPOKE TAILORING</p>
          <h1 className="text-4xl font-serif font-bold text-black mb-4">Custom Order</h1>
          <p className="text-gray-600 text-sm max-w-lg mx-auto">
            Have a piece made exclusively for you. Share your vision, measurements, and fabric preferences — our master tailors will bring it to life.
          </p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center justify-center gap-0 mb-12">
          {STAGES.map((s, idx) => (
            <React.Fragment key={s.id}>
              <button
                onClick={() => step > s.id && setStep(s.id)}
                className={`flex flex-col items-center gap-1 ${step >= s.id ? 'opacity-100' : 'opacity-40'}`}
              >
                <span className={`w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 transition-colors ${
                  step === s.id ? 'border-black bg-black text-white' : step > s.id ? 'border-black bg-black text-white' : 'border-gray-300'
                }`}>
                  {step > s.id ? '✓' : s.icon}
                </span>
                <span className="text-[10px] font-bold tracking-widest text-gray-600">{s.label}</span>
              </button>
              {idx < STAGES.length - 1 && (
                <div className={`flex-1 h-0.5 mx-3 mb-4 ${step > s.id ? 'bg-black' : 'bg-gray-200'}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded">{error}</div>
        )}

        {/* ── Step 1: Design Details ── */}
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-serif font-bold text-black">Design Details</h2>

            <div>
              <label className="block text-xs font-bold tracking-widest text-black mb-2">DESIGN NAME / INSPIRATION</label>
              <input
                name="designName"
                value={form.designName}
                onChange={handleChange}
                placeholder="e.g. Off-shoulder ball gown, Bridgerton-inspired..."
                className="w-full border-b border-gray-300 py-2 text-sm focus:outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="block text-xs font-bold tracking-widest text-black mb-2">FABRIC TYPE</label>
              <div className="flex flex-wrap gap-2">
                {FABRICS.map((f) => (
                  <button key={f} onClick={() => setForm((p) => ({ ...p, fabricType: f }))}
                    className={`px-3 py-1.5 text-xs border transition-colors ${form.fabricType === f ? 'border-black bg-black text-white' : 'border-gray-300 text-gray-700 hover:border-black'}`}>
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold tracking-widest text-black mb-2">COLOR PREFERENCE</label>
              <div className="flex flex-wrap gap-2">
                {COLORS.map((c) => (
                  <button key={c} onClick={() => setForm((p) => ({ ...p, fabricColor: c }))}
                    className={`px-3 py-1.5 text-xs border transition-colors ${form.fabricColor === c ? 'border-black bg-black text-white' : 'border-gray-300 text-gray-700 hover:border-black'}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold tracking-widest text-black mb-2">DESIGN NOTES & SPECIAL REQUESTS</label>
              <textarea
                name="designNotes"
                value={form.designNotes}
                onChange={handleChange}
                placeholder="Describe your dream piece in detail. Include neckline, silhouette, length, sleeves, embellishments..."
                rows={5}
                className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold tracking-widest text-black mb-2">EMAIL *</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} required
                  className="w-full border-b border-gray-300 py-2 text-sm focus:outline-none focus:border-black" />
              </div>
              <div>
                <label className="block text-xs font-bold tracking-widest text-black mb-2">PHONE / WHATSAPP *</label>
                <input name="phone" type="tel" value={form.phone} onChange={handleChange} required
                  className="w-full border-b border-gray-300 py-2 text-sm focus:outline-none focus:border-black" />
              </div>
            </div>

            <div className="pt-4">
              <button
                onClick={() => {
                  if (!form.email || !form.phone) { setError('Email and phone are required'); return }
                  setError('')
                  setStep(2)
                }}
                className="w-full py-4 bg-black text-white text-xs font-bold tracking-widest hover:bg-gray-800 transition-colors"
              >
                NEXT: MEASUREMENTS →
              </button>
            </div>
          </div>
        )}

        {/* ── Step 2: Measurements ── */}
        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-serif font-bold text-black">Your Measurements</h2>

            {savedMeasurements.length > 0 && (
              <div className="p-4 bg-gray-50 border border-gray-200 rounded">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={useSaved} onChange={(e) => setUseSaved(e.target.checked)} className="w-4 h-4" />
                  <span className="text-sm font-semibold text-gray-700">Use a saved measurement profile</span>
                </label>
                {useSaved && (
                  <div className="mt-3 space-y-2">
                    {savedMeasurements.map((m) => (
                      <label key={m.id} className="flex items-center gap-3 cursor-pointer">
                        <input type="radio" name="savedMeasurement" value={m.id}
                          checked={selectedSavedId === m.id}
                          onChange={() => setSelectedSavedId(m.id)} className="w-4 h-4" />
                        <span className="text-sm text-gray-700">{m.label} {m.isDefault && '(Default)'}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}

            {!useSaved && (
              <>
                <div className="p-4 bg-amber-50 border border-amber-200 rounded text-sm text-amber-800">
                  <strong>📏 Tip:</strong> Measure in inches. Wear form-fitting clothing and stand straight. Ask someone to help for accuracy.
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { name: 'chest', label: 'Chest (inches)' },
                    { name: 'waist', label: 'Waist (inches)' },
                    { name: 'hips', label: 'Hips (inches)' },
                    { name: 'shoulder', label: 'Shoulder Width' },
                    { name: 'armLength', label: 'Arm Length' },
                    { name: 'dressLength', label: 'Dress Length' },
                    { name: 'bustPoint', label: 'Bust Point' },
                  ].map((field) => (
                    <div key={field.name}>
                      <label className="block text-[10px] font-bold tracking-widest text-gray-500 mb-1">{field.label.toUpperCase()}</label>
                      <input
                        name={field.name}
                        type="number"
                        step="0.5"
                        value={(measurements as any)[field.name]}
                        onChange={handleMeasurementChange}
                        placeholder="0.0"
                        className="w-full border-b border-gray-300 py-2 text-sm focus:outline-none focus:border-black"
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-bold tracking-widest text-black mb-2">ADDITIONAL NOTES</label>
                  <textarea
                    name="notes"
                    value={measurements.notes}
                    onChange={handleMeasurementChange}
                    placeholder="Any fitting preferences, alterations, or special instructions..."
                    rows={3}
                    className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black resize-none"
                  />
                </div>
              </>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold tracking-widest text-black mb-2">DELIVERY ADDRESS</label>
                <input name="street" placeholder="Street address" value={form.shippingAddress.street} onChange={handleAddressChange}
                  className="w-full border-b border-gray-300 py-2 text-sm focus:outline-none focus:border-black mb-2" />
                <input name="city" placeholder="City" value={form.shippingAddress.city} onChange={handleAddressChange}
                  className="w-full border-b border-gray-300 py-2 text-sm focus:outline-none focus:border-black mb-2" />
                <input name="state" placeholder="State" value={form.shippingAddress.state} onChange={handleAddressChange}
                  className="w-full border-b border-gray-300 py-2 text-sm focus:outline-none focus:border-black" />
              </div>
              <div className="flex flex-col justify-end">
                <div className="bg-gray-50 p-4 text-sm text-gray-600 rounded">
                  <p className="font-semibold text-black mb-2">💳 Payment Process</p>
                  <p>1. Submit your order — free</p>
                  <p>2. We'll send a quote within 24 hours</p>
                  <p>3. Pay 50% deposit to begin</p>
                  <p>4. Pay balance before delivery</p>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button onClick={() => setStep(1)}
                className="flex-1 py-4 border border-gray-300 text-xs font-bold tracking-widest hover:border-black transition-colors">
                ← BACK
              </button>
              <button onClick={() => setStep(3)}
                className="flex-1 py-4 bg-black text-white text-xs font-bold tracking-widest hover:bg-gray-800 transition-colors">
                REVIEW ORDER →
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3: Review & Submit ── */}
        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-serif font-bold text-black">Review Your Order</h2>

            <div className="border border-gray-200 divide-y divide-gray-100">
              <div className="p-4">
                <p className="text-xs font-bold tracking-widest text-gray-400 mb-2">DESIGN</p>
                <p className="text-sm font-medium">{form.designName || '—'}</p>
                <p className="text-sm text-gray-600">{form.fabricType} · {form.fabricColor}</p>
                {form.designNotes && <p className="text-sm text-gray-500 mt-1">{form.designNotes}</p>}
              </div>
              <div className="p-4">
                <p className="text-xs font-bold tracking-widest text-gray-400 mb-2">CONTACT</p>
                <p className="text-sm">{form.email}</p>
                <p className="text-sm text-gray-600">{form.phone}</p>
              </div>
              <div className="p-4">
                <p className="text-xs font-bold tracking-widest text-gray-400 mb-2">MEASUREMENTS</p>
                {useSaved && selectedSavedId ? (
                  <p className="text-sm">Using saved profile: {savedMeasurements.find(m => m.id === selectedSavedId)?.label}</p>
                ) : (
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    {Object.entries(measurements).filter(([k, v]) => k !== 'notes' && v).map(([k, v]) => (
                      <p key={k} className="text-gray-600"><span className="font-medium">{k}:</span> {v}"</p>
                    ))}
                  </div>
                )}
              </div>
              <div className="p-4">
                <p className="text-xs font-bold tracking-widest text-gray-400 mb-2">DELIVERY</p>
                <p className="text-sm text-gray-600">
                  {[form.shippingAddress.street, form.shippingAddress.city, form.shippingAddress.state].filter(Boolean).join(', ') || 'No address provided'}
                </p>
              </div>
            </div>

            <div className="p-4 bg-black text-white">
              <p className="text-xs tracking-widest mb-2 opacity-60">WHAT HAPPENS NEXT</p>
              <div className="space-y-1 text-sm">
                <p>✓ Order submitted — we'll review your requirements</p>
                <p>✓ Quote sent to you within 24 hours via WhatsApp/Email</p>
                <p>✓ 50% deposit to begin production</p>
                <p>✓ Real-time production updates via WhatsApp</p>
                <p>✓ Balance payment before delivery</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(2)}
                className="flex-1 py-4 border border-gray-300 text-xs font-bold tracking-widest hover:border-black transition-colors">
                ← BACK
              </button>
              <button onClick={submitOrder} disabled={loading}
                className="flex-1 py-4 bg-black text-white text-xs font-bold tracking-widest hover:bg-gray-800 transition-colors disabled:opacity-60">
                {loading ? 'SUBMITTING...' : 'SUBMIT CUSTOM ORDER'}
              </button>
            </div>
          </div>
        )}

        {/* Bottom info */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-gray-100 pt-12">
          {[
            { icon: '⏱', title: '4–6 Weeks', desc: 'Average production time for custom pieces' },
            { icon: '📞', title: '24hr Response', desc: 'We quote your order within 24 hours' },
            { icon: '✈️', title: 'Worldwide', desc: 'We ship globally to your door' },
          ].map((item) => (
            <div key={item.title} className="text-center">
              <div className="text-2xl mb-2">{item.icon}</div>
              <p className="text-sm font-bold text-black">{item.title}</p>
              <p className="text-xs text-gray-500 mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}

export default CustomOrderPage
