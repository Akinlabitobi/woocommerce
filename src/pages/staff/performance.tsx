import React, { FC, useEffect, useState } from 'react'
import Layout from '@/components/layout/Layout'
import Link from 'next/link'
import { useAuthStore } from '@/store/authStore'

const StaffPerformancePage: FC = () => {
  const { token } = useAuthStore()
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/orders?limit=50', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => { if (d.success) setOrders(d.data) })
      .finally(() => setLoading(false))
  }, [])

  const delivered = orders.filter((o) => o.status === 'DELIVERED').length
  const cancelled = orders.filter((o) => o.status === 'CANCELLED').length
  const completionRate = orders.length > 0 ? Math.round((delivered / orders.length) * 100) : 0

  return (
    <Layout>
      <div className="bg-gray-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <Link href="/staff" className="text-sm text-luxury-accent hover:underline mb-4 block">← Staff Portal</Link>
          <h1 className="text-4xl font-serif font-bold text-luxury-dark mb-8">My Performance</h1>

          {loading ? (
            <div className="text-center py-20 text-gray-500">Loading...</div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Assigned', value: orders.length, color: 'bg-blue-50 border-blue-200' },
                  { label: 'Delivered', value: delivered, color: 'bg-green-50 border-green-200' },
                  { label: 'Cancelled', value: cancelled, color: 'bg-red-50 border-red-200' },
                  { label: 'Completion Rate', value: `${completionRate}%`, color: 'bg-purple-50 border-purple-200' },
                ].map((stat) => (
                  <div key={stat.label} className={`${stat.color} border p-4 rounded-xl text-center`}>
                    <p className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</p>
                    <p className="text-xs font-medium text-gray-600">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-luxury-dark mb-4">Completion Rate</h2>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="w-full bg-gray-200 rounded-full h-4">
                      <div className="bg-green-500 h-4 rounded-full transition-all"
                        style={{ width: `${completionRate}%` }} />
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-gray-900 w-16">{completionRate}%</span>
                </div>
                <p className="text-sm text-gray-500 mt-2">{delivered} of {orders.length} orders delivered successfully</p>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-luxury-dark mb-4">Order Breakdown</h2>
                <div className="space-y-3">
                  {Object.entries(
                    orders.reduce((acc: any, o) => {
                      acc[o.status] = (acc[o.status] || 0) + 1
                      return acc
                    }, {})
                  ).map(([status, count]: any) => (
                    <div key={status} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">{status}</span>
                      <div className="flex items-center gap-3">
                        <div className="w-32 bg-gray-100 rounded-full h-2">
                          <div className="bg-luxury-accent h-2 rounded-full"
                            style={{ width: `${(count / orders.length) * 100}%` }} />
                        </div>
                        <span className="text-sm font-bold text-gray-900 w-6">{count}</span>
                      </div>
                    </div>
                  ))}
                  {orders.length === 0 && <p className="text-sm text-gray-500">No orders yet</p>}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}

export default StaffPerformancePage
