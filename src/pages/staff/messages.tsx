import React, { FC, useState } from 'react'
import Layout from '@/components/layout/Layout'
import Link from 'next/link'

const StaffMessagesPage: FC = () => {
  const [form, setForm] = useState({ customerPhone: '', message: '', channel: 'whatsapp' })
  const [sent, setSent] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (form.channel === 'whatsapp') {
      const encoded = encodeURIComponent(form.message)
      const phone = form.customerPhone.replace(/\D/g, '')
      window.open(`https://wa.me/${phone}?text=${encoded}`, '_blank')
    }
    setSent(true)
    setTimeout(() => setSent(false), 3000)
  }

  const templates = [
    'Hello! Your order is being processed. We will update you shortly.',
    'Your order is ready for pickup. Please visit our store at your convenience.',
    'Your order has been shipped! Tracking number: [TRACKING_NUMBER]',
    'Hi! We need your measurements for your custom order. Please reply with: Chest, Waist, Hips, Height.',
    'Thank you for shopping with ByKeerah! Your order has been delivered. We hope you love it!',
  ]

  return (
    <Layout>
      <div className="bg-gray-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <Link href="/staff" className="text-sm text-luxury-accent hover:underline mb-4 block">← Staff Portal</Link>
          <h1 className="text-4xl font-serif font-bold text-luxury-dark mb-8">Customer Messages</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-luxury-dark mb-6">Send Message</h2>

                {sent && (
                  <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
                    WhatsApp opened with message ready to send!
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Channel</label>
                    <select value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-luxury-accent">
                      <option value="whatsapp">WhatsApp</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Customer Phone / WhatsApp</label>
                    <input type="tel" value={form.customerPhone}
                      onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                      placeholder="+234 800 000 0000" required
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-luxury-accent" />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Message</label>
                    <textarea value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Type your message..." rows={5} required
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-luxury-accent resize-none" />
                  </div>

                  <button type="submit"
                    className="w-full py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-all">
                    Open WhatsApp
                  </button>
                </form>
              </div>
            </div>

            {/* Templates */}
            <div>
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-luxury-dark mb-4">Message Templates</h3>
                <div className="space-y-3">
                  {templates.map((t, i) => (
                    <button key={i} onClick={() => setForm({ ...form, message: t })}
                      className="w-full text-left text-xs text-gray-600 p-3 border border-gray-200 rounded-lg hover:border-luxury-accent hover:bg-luxury-rose transition-all">
                      {t.slice(0, 60)}...
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default StaffMessagesPage
