import React, { FC, useEffect, useState } from 'react'
import Layout from '@/components/layout/Layout'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useAuthStore } from '@/store/authStore'

const OrderSuccessPage: FC = () => {
  const router = useRouter()
  const { ref } = router.query
  const { token } = useAuthStore()
  const [verifying, setVerifying] = useState(true)
  const [order, setOrder] = useState<any>(null)
  const [orderDetail, setOrderDetail] = useState<any>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!ref) return
    verifyPayment()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref])

  const verifyPayment = async () => {
    try {
      const res = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ reference: ref }),
      })
      const data = await res.json()
      if (data.success && data.data.verified) {
        setOrder(data.data.payment)
        // Fetch full order details (assigned staff, invoice)
        const orderId = data.data.payment?.orderId
        if (orderId) {
          const orderRes = await fetch(`/api/orders/${orderId}`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          const orderData = await orderRes.json()
          if (orderData.success) setOrderDetail(orderData.data)
        }
      } else {
        setError('Payment could not be verified. Please contact support.')
      }
    } catch {
      setError('Failed to verify payment. Please contact support.')
    }
    setVerifying(false)
  }

  if (verifying) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-24 text-center">
          <div className="animate-pulse space-y-4">
            <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto" />
            <div className="h-8 bg-gray-200 rounded w-48 mx-auto" />
            <div className="h-4 bg-gray-200 rounded w-64 mx-auto" />
          </div>
          <p className="text-gray-500 mt-8 text-sm tracking-wide">Confirming your payment...</p>
        </div>
      </Layout>
    )
  }

  if (error) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-24 text-center">
          <div className="bg-red-50 border border-red-200 p-8 rounded-xl">
            <div className="text-4xl mb-4">⚠</div>
            <h1 className="text-2xl font-bold text-red-800 mb-2">Payment Issue</h1>
            <p className="text-red-600 mb-6">{error}</p>
            <Link href="/account" className="text-luxury-accent hover:underline">View Your Orders</Link>
          </div>
        </div>
      </Layout>
    )
  }

  const staff = orderDetail?.assignedStaff
  const invoice = orderDetail?.invoice

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-16">

        {/* Success Banner */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-serif font-bold text-luxury-dark mb-2">Order Confirmed!</h1>
          <p className="text-gray-500 text-sm mb-1">Reference: <span className="font-mono">{ref}</span></p>
          {orderDetail?.orderNumber && (
            <p className="text-gray-500 text-sm">Order: <strong>{orderDetail.orderNumber}</strong></p>
          )}
        </div>

        {/* Invoice sent notice */}
        {invoice && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 mb-6 flex items-start gap-4">
            <div className="text-2xl">📄</div>
            <div>
              <p className="font-bold text-blue-900 text-sm">Invoice Sent to Your Email</p>
              <p className="text-blue-700 text-xs mt-1">
                Invoice <strong>{invoice.invoiceNumber}</strong> has been emailed to you and our team. Keep it for your records.
              </p>
            </div>
          </div>
        )}

        {/* Assigned staff card */}
        {staff && (
          <div className="bg-luxury-rose border border-luxury-accent/20 rounded-xl p-6 mb-6">
            <p className="text-xs font-bold tracking-widest text-luxury-accent mb-3">YOUR DEDICATED STYLIST</p>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-luxury-dark flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                {staff.name?.[0] || 'S'}
              </div>
              <div>
                <p className="font-bold text-luxury-dark">{staff.name}</p>
                <p className="text-sm text-gray-600">{staff.email}</p>
                {staff.phone && <p className="text-sm text-gray-600">{staff.phone}</p>}
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-4">
              {staff.name?.split(' ')[0]} has been assigned to your order and will guide you through every step — from measurements to delivery.
            </p>
          </div>
        )}

        {/* What happens next */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
          <h3 className="font-bold text-luxury-dark mb-4">What happens next?</h3>
          <ol className="space-y-3 text-sm text-gray-700">
            {[
              { step: '1', text: 'Your stylist will reach out within 24 hours to confirm details' },
              { step: '2', text: 'Measurements and customization notes will be confirmed' },
              { step: '3', text: 'Your piece will be crafted and packaged with care' },
              { step: '4', text: "You'll receive tracking info when your order ships" },
            ].map(({ step, text }) => (
              <li key={step} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-luxury-accent text-black text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {step}
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Order items summary */}
        {orderDetail?.items?.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
            <h3 className="font-bold text-luxury-dark mb-4">Your Order</h3>
            <div className="space-y-3">
              {orderDetail.items.map((item: any) => (
                <div key={item.id} className="flex justify-between items-start text-sm">
                  <div>
                    <p className="font-medium text-gray-900">{item.product?.name || 'Item'}</p>
                    <p className="text-xs text-gray-500">{[item.size, item.color, `Qty: ${item.quantity}`].filter(Boolean).join(' · ')}</p>
                  </div>
                  <span className="font-bold text-gray-900 ml-4">${item.totalPrice?.toLocaleString()}</span>
                </div>
              ))}
              <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-luxury-dark">
                <span>Total Paid</span>
                <span>${orderDetail.total?.toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/account"
            className="flex-1 py-4 bg-luxury-dark text-white font-bold text-sm tracking-widest text-center hover:bg-gray-800 transition-colors">
            VIEW MY ORDERS
          </Link>
          <Link href="/shop"
            className="flex-1 py-4 border border-gray-300 text-gray-700 font-bold text-sm tracking-widest text-center hover:bg-gray-50 transition-colors">
            CONTINUE SHOPPING
          </Link>
        </div>

      </div>
    </Layout>
  )
}

export default OrderSuccessPage
