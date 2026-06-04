import React, { FC, useEffect, useState } from 'react'
import Layout from '@/components/layout/Layout'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useAuthStore } from '@/store/authStore'

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-purple-100 text-purple-800',
  READY_FOR_PICKUP: 'bg-orange-100 text-orange-800',
  SHIPPED: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-gray-100 text-gray-800',
}

const OrderDetailPage: FC = () => {
  const router = useRouter()
  const { id } = router.query
  const { token } = useAuthStore()
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    fetch(`/api/orders/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setOrder(d.data)
        else setError(d.error || 'Order not found')
      })
      .catch(() => setError('Failed to load order'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 py-24 text-center text-gray-500">Loading order...</div>
      </Layout>
    )
  }

  if (error) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 py-24 text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Link href="/account" className="text-luxury-accent hover:underline">Back to My Orders</Link>
        </div>
      </Layout>
    )
  }

  const shippingAddress = (() => { try { return JSON.parse(order.shippingAddress) } catch { return {} } })()

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/account" className="text-sm text-luxury-accent hover:underline mb-2 block">← My Orders</Link>
            <h1 className="text-3xl font-serif font-bold text-luxury-dark">{order.orderNumber}</h1>
            <p className="text-gray-500 text-sm mt-1">Placed on {new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
          <div className="text-right">
            <span className={`px-4 py-2 rounded-full text-sm font-bold ${statusColors[order.status] || 'bg-gray-100 text-gray-800'}`}>
              {order.status}
            </span>
            <p className={`text-sm mt-2 font-semibold ${order.paymentStatus === 'PAID' ? 'text-green-600' : 'text-red-600'}`}>
              Payment: {order.paymentStatus}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main */}
          <div className="lg:col-span-2 space-y-6">
            {/* Items */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-100">
                <h2 className="font-bold text-luxury-dark">Order Items</h2>
              </div>
              <div className="divide-y divide-gray-100">
                {order.items?.map((item: any) => (
                  <div key={item.id} className="p-4 flex items-center gap-4">
                    {item.product?.images?.[0] && (
                      <img src={item.product.images[0]} alt={item.product.name}
                        className="w-16 h-16 object-cover rounded-lg flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-sm">{item.product?.name}</p>
                      <p className="text-xs text-gray-500">
                        {[item.size && `Size: ${item.size}`, item.color && `Color: ${item.color}`, `Qty: ${item.quantity}`].filter(Boolean).join(' | ')}
                      </p>
                    </div>
                    <p className="font-bold text-sm text-luxury-dark">${item.totalPrice?.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="font-bold text-luxury-dark mb-4">Shipping Address</h2>
              <p className="text-gray-700 text-sm">{shippingAddress.street}</p>
              <p className="text-gray-700 text-sm">{shippingAddress.city}, {shippingAddress.state}</p>
              <p className="text-gray-700 text-sm">{shippingAddress.country}</p>
              {order.trackingNumber && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm font-semibold text-blue-800">Tracking: {order.trackingNumber}</p>
                </div>
              )}
              {order.customNotes && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Special Notes</p>
                  <p className="text-sm text-gray-700">{order.customNotes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Price Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="font-bold text-luxury-dark mb-4">Order Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>${order.subtotal?.toLocaleString()}</span>
                </div>
                {order.shippingCost > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span>${order.shippingCost?.toLocaleString()}</span>
                  </div>
                )}
                {order.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-${order.discount?.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-luxury-dark text-base pt-2 border-t border-gray-200 mt-2">
                  <span>Total</span>
                  <span>${order.total?.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="font-bold text-luxury-dark mb-4">Contact Info</h2>
              <p className="text-sm text-gray-600 mb-1">{order.email}</p>
              <p className="text-sm text-gray-600">{order.phone}</p>
              {order.whatsapp && <p className="text-sm text-gray-600">WhatsApp: {order.whatsapp}</p>}
            </div>

            {order.invoice && (
              <div className="bg-luxury-rose rounded-xl p-4 text-center">
                <p className="font-bold text-luxury-dark mb-1 text-sm">Invoice #{order.invoice.invoiceNumber}</p>
                {order.invoice.pdfUrl ? (
                  <a href={order.invoice.pdfUrl} target="_blank" rel="noreferrer"
                    className="text-xs text-luxury-accent hover:underline">Download PDF</a>
                ) : (
                  <p className="text-xs text-gray-500">Invoice generated</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default OrderDetailPage
