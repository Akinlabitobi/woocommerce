import React, { FC, useState } from 'react'
import Layout from '@/components/layout/Layout'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { useCurrencyStore } from '@/store/currencyStore'

interface CheckoutForm {
  email: string
  name: string
  phone: string
  whatsapp: string
  street: string
  city: string
  state: string
  country: string
  zipCode: string
  sameAsBilling: boolean
  billingStreet: string
  billingCity: string
  billingState: string
  billingCountry: string
  billingZip: string
  customNotes: string
  couponCode: string
  paymentMethod: 'PAYSTACK' | 'FLUTTERWAVE' | 'BANK_TRANSFER' | 'DEMO'
}

const CheckoutPage: FC = () => {
  const router = useRouter()
  const { items, total: cartTotal, calculateTotal, clearCart } = useCartStore()
  const { user, isAuthenticated } = useAuthStore()
  const { currencyCode, fmt } = useCurrencyStore()

  const [form, setForm] = useState<CheckoutForm>({
    email: user?.email || '',
    name: (user as any)?.name || '',
    phone: (user as any)?.phone || '',
    whatsapp: (user as any)?.whatsapp || '',
    street: '', city: '', state: '', country: 'Nigeria', zipCode: '',
    sameAsBilling: true,
    billingStreet: '', billingCity: '', billingState: '', billingCountry: 'Nigeria', billingZip: '',
    customNotes: '',
    couponCode: '',
    paymentMethod: 'DEMO',
  })

  const [couponDiscount, setCouponDiscount] = useState(0)
  const [couponMsg, setCouponMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [bankDetails, setBankDetails] = useState<any>(null)

  const subtotal = calculateTotal()
  const shippingCost = subtotal >= 50000 ? 0 : 2500
  const tax = 0
  const total = subtotal + shippingCost + tax - couponDiscount

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const applyCoupon = async () => {
    if (!form.couponCode.trim()) return
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: form.couponCode, subtotal }),
      })
      const data = await res.json()
      if (data.success) {
        setCouponDiscount(data.data.discount)
        setCouponMsg(`Coupon applied! You save ₦${data.data.discount.toLocaleString()}`)
      } else {
        setCouponMsg(data.error)
        setCouponDiscount(0)
      }
    } catch {
      setCouponMsg('Failed to validate coupon')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isAuthenticated) {
      router.push(`/login?redirect=/checkout`)
      return
    }
    if (!items.length) {
      setError('Your cart is empty')
      return
    }

    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('auth-storage')
      let authToken = ''
      if (token) {
        try {
          const parsed = JSON.parse(token)
          authToken = parsed?.state?.token || ''
        } catch {}
      }

      // Create order
      const orderRes = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            size: item.size || '',
            color: item.color || '',
          })),
          email: form.email,
          phone: form.phone,
          whatsapp: form.whatsapp || null,
          shippingAddress: {
            street: form.street, city: form.city, state: form.state,
            country: form.country, zipCode: form.zipCode,
          },
          billingAddress: form.sameAsBilling
            ? { street: form.street, city: form.city, state: form.state, country: form.country, zipCode: form.zipCode }
            : { street: form.billingStreet, city: form.billingCity, state: form.billingState, country: form.billingCountry, zipCode: form.billingZip },
          customNotes: form.customNotes || null,
          couponCode: form.couponCode || null,
        }),
      })

      const orderData = await orderRes.json()
      if (!orderData.success) {
        setError(orderData.error || 'Failed to create order')
        setLoading(false)
        return
      }

      const orderId = orderData.data.id

      // Initialize payment
      const payRes = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ orderId, paymentMethod: form.paymentMethod, currency: currencyCode }),
      })

      const payData = await payRes.json()
      if (!payData.success) {
        setError(payData.error || 'Payment initialization failed')
        setLoading(false)
        return
      }

      clearCart()

      if (form.paymentMethod === 'BANK_TRANSFER') {
        setBankDetails({ ...payData.data, orderNumber: orderData.data.orderNumber })
        setLoading(false)
        return
      }

      // Redirect to payment gateway
      window.location.href = payData.data.authorizationUrl
    } catch (err) {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  if (!items.length && !bankDetails) {
    return (
      <Layout>
        <div className="max-w-6xl mx-auto px-4 py-24 text-center">
          <h1 className="text-4xl font-serif font-bold text-luxury-dark mb-4">Your cart is empty</h1>
          <p className="text-gray-600 mb-8">Add some items before checking out.</p>
          <Link href="/shop" className="px-8 py-3 bg-luxury-dark text-white font-bold rounded-lg hover:bg-gray-800 transition-all">
            Continue Shopping
          </Link>
        </div>
      </Layout>
    )
  }

  if (bankDetails) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-24 text-center">
          <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-200">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-3xl font-serif font-bold text-luxury-dark mb-2">Order Placed!</h1>
            <p className="text-gray-600 mb-6">Order #{bankDetails.orderNumber}</p>
            <div className="bg-gray-50 p-6 rounded-lg text-left mb-6">
              <h3 className="font-bold text-gray-900 mb-4">Bank Transfer Details</h3>
              <p className="text-gray-600 mb-1"><span className="font-semibold">Bank:</span> {bankDetails.bankDetails.bankName}</p>
              <p className="text-gray-600 mb-1"><span className="font-semibold">Account Name:</span> {bankDetails.bankDetails.accountName}</p>
              <p className="text-gray-600 mb-1"><span className="font-semibold">Account Number:</span> {bankDetails.bankDetails.accountNumber}</p>
              <p className="text-gray-600 mb-4"><span className="font-semibold">Amount:</span> ₦{bankDetails.amount?.toLocaleString()}</p>
              <p className="text-sm text-gray-500">Use <strong>{bankDetails.reference}</strong> as your payment reference.</p>
            </div>
            <Link href="/account" className="px-8 py-3 bg-luxury-dark text-white font-bold rounded-lg hover:bg-gray-800 transition-all inline-block">
              View My Orders
            </Link>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-serif font-bold text-luxury-dark mb-12">Checkout</h1>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Checkout Form */}
            <div className="lg:col-span-2 space-y-8">
              {/* Customer Information */}
              <section className="bg-white p-8 rounded-lg shadow-sm border border-gray-200">
                <h2 className="text-2xl font-bold text-luxury-dark mb-6">Customer Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email Address *" required
                    className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:outline-none focus:border-luxury-accent" />
                  <input name="name" type="text" value={form.name} onChange={handleChange} placeholder="Full Name *" required
                    className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:outline-none focus:border-luxury-accent" />
                  <input name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="Phone Number *" required
                    className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:outline-none focus:border-luxury-accent" />
                  <input name="whatsapp" type="tel" value={form.whatsapp} onChange={handleChange} placeholder="WhatsApp Number (optional)"
                    className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:outline-none focus:border-luxury-accent" />
                </div>
              </section>

              {/* Shipping Address */}
              <section className="bg-white p-8 rounded-lg shadow-sm border border-gray-200">
                <h2 className="text-2xl font-bold text-luxury-dark mb-6">Shipping Address</h2>
                <div className="space-y-4">
                  <input name="street" type="text" value={form.street} onChange={handleChange} placeholder="Street Address *" required
                    className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:outline-none focus:border-luxury-accent" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input name="city" type="text" value={form.city} onChange={handleChange} placeholder="City *" required
                      className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:outline-none focus:border-luxury-accent" />
                    <input name="state" type="text" value={form.state} onChange={handleChange} placeholder="State/Province *" required
                      className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:outline-none focus:border-luxury-accent" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input name="country" type="text" value={form.country} onChange={handleChange} placeholder="Country *" required
                      className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:outline-none focus:border-luxury-accent" />
                    <input name="zipCode" type="text" value={form.zipCode} onChange={handleChange} placeholder="Zip Code"
                      className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:outline-none focus:border-luxury-accent" />
                  </div>
                </div>
              </section>

              {/* Billing */}
              <section className="bg-white p-8 rounded-lg shadow-sm border border-gray-200">
                <label className="flex items-center gap-3 cursor-pointer mb-6">
                  <input name="sameAsBilling" type="checkbox" checked={form.sameAsBilling} onChange={handleChange} className="w-5 h-5" />
                  <span className="font-semibold text-gray-700">Billing address same as shipping</span>
                </label>
                {!form.sameAsBilling && (
                  <div className="space-y-4">
                    <input name="billingStreet" type="text" value={form.billingStreet} onChange={handleChange} placeholder="Street Address *" required
                      className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:outline-none focus:border-luxury-accent" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input name="billingCity" type="text" value={form.billingCity} onChange={handleChange} placeholder="City *" required
                        className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:outline-none focus:border-luxury-accent" />
                      <input name="billingState" type="text" value={form.billingState} onChange={handleChange} placeholder="State *" required
                        className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:outline-none focus:border-luxury-accent" />
                    </div>
                  </div>
                )}
              </section>

              {/* Notes */}
              <section className="bg-white p-8 rounded-lg shadow-sm border border-gray-200">
                <h2 className="text-2xl font-bold text-luxury-dark mb-6">Special Notes & Customization</h2>
                <textarea name="customNotes" value={form.customNotes} onChange={handleChange}
                  placeholder="Add any special requests, customization notes, or measurements..."
                  rows={4}
                  className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:outline-none focus:border-luxury-accent resize-none" />
              </section>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-luxury-rose rounded-lg p-6 sticky top-24">
                <h2 className="text-2xl font-bold text-luxury-dark mb-6">Order Summary</h2>

                {/* Items */}
                <div className="space-y-4 mb-6 pb-6 border-b border-gray-300">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 text-sm">{item.name}</p>
                        {(item.size || item.color) && (
                          <p className="text-xs text-gray-500">
                            {[item.size && `Size: ${item.size}`, item.color && `Color: ${item.color}`, `Qty: ${item.quantity}`].filter(Boolean).join(' | ')}
                          </p>
                        )}
                      </div>
                      <span className="font-bold text-gray-900 text-sm ml-2">{fmt(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>

                {/* Coupon */}
                <div className="mb-6">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      name="couponCode"
                      value={form.couponCode}
                      onChange={handleChange}
                      placeholder="Coupon code"
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-luxury-accent"
                    />
                    <button type="button" onClick={applyCoupon}
                      className="px-4 py-2 bg-luxury-dark text-white text-sm font-semibold rounded-lg hover:bg-gray-800 transition-all">
                      Apply
                    </button>
                  </div>
                  {couponMsg && (
                    <p className={`text-xs mt-1 ${couponDiscount > 0 ? 'text-green-600' : 'text-red-600'}`}>{couponMsg}</p>
                  )}
                </div>

                {/* Pricing */}
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-gray-600 text-sm">
                    <span>Subtotal</span>
                    <span>{fmt(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 text-sm">
                    <span>Shipping</span>
                    <span>{shippingCost === 0 ? 'Free' : fmt(shippingCost)}</span>
                  </div>
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-green-600 text-sm">
                      <span>Discount</span>
                      <span>-{fmt(couponDiscount)}</span>
                    </div>
                  )}
                </div>

                {/* Total */}
                <div className="border-t border-gray-400 pt-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-bold text-luxury-dark">Total</span>
                    <span className="text-2xl font-bold text-luxury-dark">{fmt(total)}</span>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="mb-6">
                  <label className="block font-bold text-gray-700 mb-3">Payment Method</label>
                  <div className="space-y-2">
                    {[
                      { value: 'DEMO', label: '⚡ Demo Pay (instant — no real charge)' },
                      { value: 'PAYSTACK', label: 'Paystack' },
                      { value: 'FLUTTERWAVE', label: 'Flutterwave' },
                      { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
                    ].map((method) => (
                      <label key={method.value} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method.value}
                          checked={form.paymentMethod === method.value}
                          onChange={handleChange}
                          className="w-4 h-4"
                        />
                        <span className="text-gray-700">{method.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-luxury-dark text-white font-bold rounded-lg hover:bg-gray-800 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? 'Processing...' : 'Proceed to Payment'}
                </button>

                <Link href="/shop" className="block text-center text-luxury-accent hover:underline mt-4 text-sm">
                  Continue Shopping
                </Link>

                <div className="mt-6 pt-6 border-t border-gray-300 space-y-1 text-center text-xs text-gray-500">
                  <p>Secure & Encrypted Checkout</p>
                  <p>30-Day Money Back Guarantee</p>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  )
}

export default CheckoutPage
