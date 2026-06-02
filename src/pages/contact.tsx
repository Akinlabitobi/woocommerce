import React, { FC, useState } from 'react'
import Layout from '@/components/layout/Layout'

const ContactPage: FC = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    // Simulate sending — wire up to email API when configured
    await new Promise((r) => setTimeout(r, 1000))
    setSubmitted(true)
    setLoading(false)
  }

  return (
    <Layout>
      {/* Hero */}
      <section className="bg-luxury-dark text-white py-16 px-4 text-center">
        <h1 className="text-5xl font-serif font-bold mb-4">Contact Us</h1>
        <p className="text-gray-300 max-w-xl mx-auto">
          We'd love to hear from you. Our team is always ready to help.
        </p>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Contact Info */}
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-luxury-dark mb-6">Get In Touch</h2>
              {[
                { label: 'Email', value: 'hello@bykeerah.com' },
                { label: 'WhatsApp', value: '+234 800 000 0000' },
                { label: 'Instagram', value: '@bykeerah' },
                { label: 'Hours', value: 'Mon–Fri, 9AM–6PM WAT' },
              ].map((item) => (
                <div key={item.label} className="mb-4">
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">{item.label}</p>
                  <p className="text-gray-800 font-medium">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="bg-luxury-rose p-6 rounded-xl">
              <h3 className="font-bold text-luxury-dark mb-2">Order Support</h3>
              <p className="text-sm text-gray-600">
                For order inquiries, please have your order number ready. We respond within 24 hours.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            {submitted ? (
              <div className="bg-green-50 border border-green-200 text-green-800 p-8 rounded-xl text-center">
                <div className="text-4xl mb-4">✓</div>
                <h3 className="text-2xl font-bold mb-2">Message Sent!</h3>
                <p className="text-green-700">
                  Thank you for reaching out. We'll get back to you within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
                    <input name="name" type="text" value={form.name} onChange={handleChange} required
                      placeholder="Your name"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-luxury-accent" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address *</label>
                    <input name="email" type="email" value={form.email} onChange={handleChange} required
                      placeholder="you@example.com"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-luxury-accent" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Subject *</label>
                  <select name="subject" value={form.subject} onChange={handleChange} required
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-luxury-accent">
                    <option value="">Select a subject</option>
                    <option value="order">Order Inquiry</option>
                    <option value="product">Product Question</option>
                    <option value="return">Return / Refund</option>
                    <option value="shipping">Shipping</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Message *</label>
                  <textarea name="message" value={form.message} onChange={handleChange} required
                    placeholder="How can we help you?"
                    rows={6}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-luxury-accent resize-none" />
                </div>

                <button type="submit" disabled={loading}
                  className="w-full py-4 bg-luxury-dark text-white font-bold rounded-lg hover:bg-gray-800 transition-all disabled:opacity-60">
                  {loading ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </Layout>
  )
}

export default ContactPage
