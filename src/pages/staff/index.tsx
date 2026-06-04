import React, { FC, useEffect, useState } from 'react'
import Layout from '@/components/layout/Layout'
import Link from 'next/link'
import { useAuthStore } from '@/store/authStore'
import { useRouter } from 'next/router'

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-purple-100 text-purple-800',
  READY_FOR_PICKUP: 'bg-orange-100 text-orange-800',
  SHIPPED: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-green-100 text-green-800',
}

const StaffDashboardPage: FC = () => {
  const router = useRouter()
  const { user, isAuthenticated, token } = useAuthStore()
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) { router.push('/login?redirect=/staff'); return }
    if (user && !['STAFF', 'ADMIN', 'MANAGER', 'SUPER_ADMIN'].includes((user as any).role)) {
      router.push('/'); return
    }
    fetchOrders()
  }, [isAuthenticated])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/orders?limit=10', { headers: { Authorization: `Bearer ${token}` } })
      const data = await res.json()
      if (data.success) setOrders(data.data)
    } catch {}
    setLoading(false)
  }

  const updateStatus = async (orderId: string, status: string) => {
    await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    })
    fetchOrders()
  }

  const pendingCount = orders.filter((o) => ['PENDING', 'CONFIRMED', 'PROCESSING'].includes(o.status)).length
  const completedCount = orders.filter((o) => o.status === 'DELIVERED').length

  return (
    <Layout>
      <div className="bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <h1 className="text-4xl font-serif font-bold text-luxury-dark mb-8">Staff Portal</h1>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[
              { label: 'Assigned Orders', value: orders.length, color: 'bg-blue-50 border-blue-200' },
              { label: 'Active / In Progress', value: pendingCount, color: 'bg-yellow-50 border-yellow-200' },
              { label: 'Delivered', value: completedCount, color: 'bg-green-50 border-green-200' },
            ].map((stat) => (
              <div key={stat.label} className={`${stat.color} border p-6 rounded-xl`}>
                <p className="text-gray-700 text-sm mb-2 font-medium">{stat.label}</p>
                <p className="text-4xl font-bold text-gray-900">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Orders Table */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-xl font-bold text-luxury-dark">Your Assigned Orders</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b border-gray-100 bg-gray-50">
                    <tr>
                      <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Order</th>
                      <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Customer</th>
                      <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Total</th>
                      <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan={4} className="p-8 text-center text-gray-500">Loading...</td></tr>
                    ) : orders.length === 0 ? (
                      <tr><td colSpan={4} className="p-8 text-center text-gray-500">No orders assigned to you</td></tr>
                    ) : orders.map((order) => (
                      <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="p-4">
                          <p className="font-semibold text-luxury-dark text-sm">{order.orderNumber}</p>
                          <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</p>
                        </td>
                        <td className="p-4">
                          <p className="text-sm font-medium text-gray-900">{order.customer?.name || order.email}</p>
                          <p className="text-xs text-gray-500">{order.phone}</p>
                        </td>
                        <td className="p-4 font-semibold text-sm">${order.total?.toLocaleString()}</td>
                        <td className="p-4">
                          <select value={order.status}
                            onChange={(e) => updateStatus(order.id, e.target.value)}
                            className={`text-xs font-semibold px-2 py-1 rounded-full border-0 cursor-pointer ${statusColors[order.status] || 'bg-gray-100 text-gray-800'}`}>
                            {Object.keys(statusColors).map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-luxury-dark mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <Link href="/staff/messages"
                    className="block w-full py-3 bg-luxury-accent text-black font-bold rounded-lg text-center hover:bg-opacity-90 transition-all text-sm">
                    Message Customer
                  </Link>
                  <Link href="/staff/measurements"
                    className="block w-full py-2 border border-gray-300 rounded-lg text-center hover:bg-gray-50 font-semibold text-sm">
                    Collect Measurements
                  </Link>
                  <Link href="/staff/performance"
                    className="block w-full py-2 border border-gray-300 rounded-lg text-center hover:bg-gray-50 font-semibold text-sm">
                    View My Performance
                  </Link>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-luxury-dark mb-4">Your Profile</h3>
                <p className="text-sm font-medium text-gray-900">{(user as any)?.name || 'Staff Member'}</p>
                <p className="text-xs text-gray-500 mb-4">{(user as any)?.email}</p>
                <p className="text-xs text-gray-500">Role: <span className="font-semibold text-gray-700">{(user as any)?.role}</span></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default StaffDashboardPage
