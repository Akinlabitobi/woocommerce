import React, { FC, useEffect, useState } from 'react'
import AdminLayout from '@/components/layout/AdminLayout'
import Link from 'next/link'
import { useRouter } from 'next/router'

const STATUS_OPTIONS = ['PENDING', 'CONFIRMED', 'PROCESSING', 'READY_FOR_PICKUP', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED']

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  CONFIRMED: 'bg-blue-50 text-blue-700 border-blue-200',
  PROCESSING: 'bg-purple-50 text-purple-700 border-purple-200',
  READY_FOR_PICKUP: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  SHIPPED: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  DELIVERED: 'bg-green-50 text-green-700 border-green-200',
  CANCELLED: 'bg-red-50 text-red-700 border-red-200',
  REFUNDED: 'bg-gray-50 text-gray-700 border-gray-200',
}

const fmt = (n: number) =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format(n)

const OrderDetailPage: FC = () => {
  const router = useRouter()
  const { id } = router.query
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [status, setStatus] = useState('')
  const [trackingNumber, setTrackingNumber] = useState('')
  const [estimatedDelivery, setEstimatedDelivery] = useState('')
  const [customNotes, setCustomNotes] = useState('')

  useEffect(() => {
    if (!id) return
    fetch(`/api/orders/${id}`)
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          const o = d.data
          setOrder(o)
          setStatus(o.status || 'PENDING')
          setTrackingNumber(o.trackingNumber || '')
          setEstimatedDelivery(
            o.estimatedDelivery ? new Date(o.estimatedDelivery).toISOString().split('T')[0] : ''
          )
          setCustomNotes(o.customNotes || '')
        } else {
          setError('Order not found.')
        }
        setLoading(false)
      })
      .catch(() => { setError('Failed to load order.'); setLoading(false) })
  }, [id])

  const handleSave = async () => {
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          trackingNumber: trackingNumber || undefined,
          estimatedDelivery: estimatedDelivery || undefined,
          customNotes: customNotes || undefined,
        }),
      })
      const data = await res.json()
      if (data.success) {
        setOrder(data.data)
        setSuccess('Order updated successfully.')
      } else {
        setError(data.error || 'Failed to update order.')
      }
    } catch {
      setError('Network error. Please try again.')
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="max-w-5xl mx-auto px-6 py-12">
          <div className="flex items-center justify-center py-24 text-xs tracking-widest text-gray-400">LOADING…</div>
        </div>
      </AdminLayout>
    )
  }

  if (!order && error) {
    return (
      <AdminLayout>
        <div className="max-w-5xl mx-auto px-6 py-12">
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm mb-4">{error}</div>
          <Link href="/admin/orders" className="text-xs tracking-widest text-gray-500 hover:text-black">← BACK TO ORDERS</Link>
        </div>
      </AdminLayout>
    )
  }

  const shippingAddr = order?.shippingAddress as any
  const billingAddr = order?.billingAddress as any

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-400 tracking-widest mb-8">
          <Link href="/admin" className="hover:text-black">DASHBOARD</Link>
          <span>/</span>
          <Link href="/admin/orders" className="hover:text-black">ORDERS</Link>
          <span>/</span>
          <span className="text-black font-bold">{order?.orderNumber || id}</span>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-serif font-bold text-black">{order?.orderNumber || `Order #${id?.toString().slice(0, 8)}`}</h1>
            <p className="text-xs text-gray-400 tracking-widest mt-1">
              {order?.createdAt ? new Date(order.createdAt).toLocaleDateString('en-NG', { dateStyle: 'long' }) : ''}
            </p>
          </div>
          <span className={`self-start sm:self-auto px-3 py-1.5 text-xs font-bold tracking-widest border rounded ${STATUS_COLORS[status] || 'bg-gray-50 text-gray-700 border-gray-200'}`}>
            {status.replace(/_/g, ' ')}
          </span>
        </div>

        {error && <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}
        {success && <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 text-sm">{success}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left — items + management */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Items */}
            <div className="border border-gray-100 p-6">
              <h2 className="text-xs font-bold tracking-widest text-black mb-5">ORDER ITEMS</h2>
              <div className="space-y-4">
                {(order?.items || []).map((item: any) => (
                  <div key={item.id} className="flex gap-4 pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                    <div className="w-16 h-16 bg-gray-100 flex-shrink-0">
                      {item.product?.images?.[0] && (
                        <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-black truncate">{item.product?.name || item.productName}</p>
                      {(item.size || item.color) && (
                        <p className="text-xs text-gray-400 mt-0.5">
                          {[item.size, item.color].filter(Boolean).join(' · ')}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">Qty: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-black">{fmt(item.price * item.quantity)}</p>
                      <p className="text-xs text-gray-400">{fmt(item.price)} each</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="mt-5 pt-4 border-t border-gray-100 space-y-2">
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Subtotal</span>
                  <span>{fmt(order?.subtotal || 0)}</span>
                </div>
                {order?.discount > 0 && (
                  <div className="flex justify-between text-xs text-green-600">
                    <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                    <span>−{fmt(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Shipping</span>
                  <span>{order?.shippingCost > 0 ? fmt(order.shippingCost) : 'Free'}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-black pt-2 border-t border-gray-100">
                  <span>Total</span>
                  <span>{fmt(order?.total || 0)}</span>
                </div>
              </div>
            </div>

            {/* Status Management */}
            <div className="border border-gray-100 p-6">
              <h2 className="text-xs font-bold tracking-widest text-black mb-5">ORDER MANAGEMENT</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold tracking-widest text-gray-600 mb-2">STATUS</label>
                  <select
                    value={status}
                    onChange={e => setStatus(e.target.value)}
                    className="w-full border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black bg-white"
                  >
                    {STATUS_OPTIONS.map(s => (
                      <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold tracking-widest text-gray-600 mb-2">TRACKING NUMBER</label>
                  <input
                    type="text" value={trackingNumber}
                    onChange={e => setTrackingNumber(e.target.value)}
                    className="w-full border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
                    placeholder="TRK123456789"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold tracking-widest text-gray-600 mb-2">ESTIMATED DELIVERY</label>
                  <input
                    type="date" value={estimatedDelivery}
                    onChange={e => setEstimatedDelivery(e.target.value)}
                    className="w-full border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold tracking-widest text-gray-600 mb-2">INTERNAL NOTES</label>
                  <textarea
                    rows={3} value={customNotes}
                    onChange={e => setCustomNotes(e.target.value)}
                    className="w-full border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-black resize-none"
                    placeholder="Notes visible to staff only…"
                  />
                </div>
              </div>
              <div className="flex justify-end mt-4">
                <button
                  onClick={handleSave} disabled={saving}
                  className="px-10 py-3 bg-black text-white text-xs font-bold tracking-widest hover:bg-gray-800 disabled:opacity-50"
                >
                  {saving ? 'SAVING…' : 'SAVE CHANGES'}
                </button>
              </div>
            </div>

            {/* Payment Info */}
            {(order?.payments?.length > 0 || order?.paymentStatus) && (
              <div className="border border-gray-100 p-6">
                <h2 className="text-xs font-bold tracking-widest text-black mb-5">PAYMENT</h2>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-gray-400 tracking-widest mb-1">METHOD</p>
                    <p className="text-black font-medium">{order.paymentMethod || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 tracking-widest mb-1">STATUS</p>
                    <p className={`font-medium ${order.paymentStatus === 'PAID' ? 'text-green-600' : 'text-yellow-600'}`}>
                      {order.paymentStatus || '—'}
                    </p>
                  </div>
                  {order.payments?.map((p: any) => (
                    <div key={p.id} className="col-span-2 pt-3 border-t border-gray-50">
                      <p className="text-xs text-gray-400 tracking-widest mb-1">REFERENCE</p>
                      <p className="text-black text-xs font-mono">{p.reference || p.id}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right sidebar */}
          <div className="space-y-6">
            {/* Customer */}
            <div className="border border-gray-100 p-5">
              <h2 className="text-xs font-bold tracking-widest text-black mb-4">CUSTOMER</h2>
              {order?.customer ? (
                <div className="space-y-2 text-sm">
                  <p className="font-medium text-black">{order.customer.name}</p>
                  <p className="text-gray-500 text-xs">{order.customer.email}</p>
                  {order.customer.phone && <p className="text-gray-500 text-xs">{order.customer.phone}</p>}
                  {order.customer.whatsapp && (
                    <a
                      href={`https://wa.me/${order.customer.whatsapp.replace(/\D/g, '')}`}
                      target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-green-600 hover:text-green-700 mt-1"
                    >
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347"/>
                      </svg>
                      WhatsApp
                    </a>
                  )}
                  <Link
                    href={`/admin/customers`}
                    className="block text-xs tracking-widest text-gray-400 hover:text-black mt-2"
                  >
                    VIEW ALL CUSTOMERS →
                  </Link>
                </div>
              ) : (
                <p className="text-xs text-gray-400">Guest order</p>
              )}
            </div>

            {/* Shipping Address */}
            {shippingAddr && (
              <div className="border border-gray-100 p-5">
                <h2 className="text-xs font-bold tracking-widest text-black mb-4">SHIPPING ADDRESS</h2>
                <address className="not-italic text-sm text-gray-700 space-y-0.5">
                  <p className="font-medium">{shippingAddr.name || shippingAddr.firstName + ' ' + shippingAddr.lastName}</p>
                  {shippingAddr.address && <p>{shippingAddr.address}</p>}
                  {shippingAddr.address2 && <p>{shippingAddr.address2}</p>}
                  <p>{[shippingAddr.city, shippingAddr.state].filter(Boolean).join(', ')}</p>
                  {shippingAddr.country && <p>{shippingAddr.country}</p>}
                  {shippingAddr.phone && <p className="text-gray-500 text-xs mt-1">{shippingAddr.phone}</p>}
                </address>
              </div>
            )}

            {/* Billing Address */}
            {billingAddr && billingAddr !== shippingAddr && (
              <div className="border border-gray-100 p-5">
                <h2 className="text-xs font-bold tracking-widest text-black mb-4">BILLING ADDRESS</h2>
                <address className="not-italic text-sm text-gray-700 space-y-0.5">
                  <p className="font-medium">{billingAddr.name || billingAddr.firstName + ' ' + billingAddr.lastName}</p>
                  {billingAddr.address && <p>{billingAddr.address}</p>}
                  <p>{[billingAddr.city, billingAddr.state].filter(Boolean).join(', ')}</p>
                </address>
              </div>
            )}

            {/* Order Summary */}
            <div className="border border-gray-100 p-5">
              <h2 className="text-xs font-bold tracking-widest text-black mb-4">ORDER SUMMARY</h2>
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <dt className="text-gray-400 tracking-widest">ORDER ID</dt>
                  <dd className="text-black font-mono text-[10px]">{order?.id?.slice(0, 8)}…</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-400 tracking-widest">PLACED</dt>
                  <dd className="text-black">{order?.createdAt ? new Date(order.createdAt).toLocaleDateString() : '—'}</dd>
                </div>
                {order?.deliveredAt && (
                  <div className="flex justify-between">
                    <dt className="text-gray-400 tracking-widest">DELIVERED</dt>
                    <dd className="text-black">{new Date(order.deliveredAt).toLocaleDateString()}</dd>
                  </div>
                )}
                <div className="flex justify-between font-bold text-sm pt-2 border-t border-gray-100">
                  <dt className="text-black">TOTAL</dt>
                  <dd className="text-black">{fmt(order?.total || 0)}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100">
          <Link href="/admin/orders" className="text-xs tracking-widest text-gray-500 hover:text-black">
            ← BACK TO ORDERS
          </Link>
        </div>
      </div>
    </AdminLayout>
  )
}

export default OrderDetailPage
