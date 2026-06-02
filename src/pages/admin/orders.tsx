import React, { FC, useEffect, useState } from 'react'
import AdminLayout from '@/components/layout/AdminLayout'
import Link from 'next/link'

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

const AdminOrdersPage: FC = () => {
  const [orders, setOrders] = useState<any[]>([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 })
  const [filter, setFilter] = useState({ status: '', page: 1 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchOrders()
  }, [filter])

  const fetchOrders = async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: filter.page.toString(), limit: '20' })
    if (filter.status) params.append('status', filter.status)
    try {
      const res = await fetch(`/api/orders?${params}`, {})
      const data = await res.json()
      if (data.success) { setOrders(data.data); setPagination(data.pagination) }
    } catch {}
    setLoading(false)
  }

  const updateStatus = async (orderId: string, status: string) => {
    await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    fetchOrders()
  }

  return (
    <AdminLayout>
      <div className="bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-8">
            <div>
              <Link href="/admin" className="text-sm text-luxury-accent hover:underline mb-2 block">← Dashboard</Link>
              <h1 className="text-4xl font-serif font-bold text-luxury-dark">Orders</h1>
              <p className="text-gray-500 mt-1">{pagination.total} total orders</p>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6 flex gap-3 flex-wrap">
            {['', 'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((s) => (
              <button key={s}
                onClick={() => setFilter({ status: s, page: 1 })}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${filter.status === s ? 'bg-luxury-dark text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {s || 'All'}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-200 bg-gray-50">
                  <tr>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Order</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Customer</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Total</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Payment</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Date</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={7} className="p-8 text-center text-gray-500">Loading...</td></tr>
                  ) : orders.length === 0 ? (
                    <tr><td colSpan={7} className="p-8 text-center text-gray-500">No orders found</td></tr>
                  ) : orders.map((order) => (
                    <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="p-4">
                        <Link href={`/admin/orders/${order.id}`} className="font-semibold text-luxury-dark hover:text-luxury-accent text-sm">
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="p-4">
                        <p className="text-sm font-medium text-gray-900">{order.customer?.name}</p>
                        <p className="text-xs text-gray-500">{order.email}</p>
                      </td>
                      <td className="p-4 font-semibold text-sm">₦{order.total?.toLocaleString()}</td>
                      <td className="p-4">
                        <select
                          value={order.status}
                          onChange={(e) => updateStatus(order.id, e.target.value)}
                          className={`text-xs font-semibold px-2 py-1 rounded-full border-0 cursor-pointer ${statusColors[order.status]}`}>
                          {Object.keys(statusColors).map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-4">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${order.paymentStatus === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="p-4 text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td className="p-4">
                        <Link href={`/admin/orders/${order.id}`} className="text-xs text-luxury-accent hover:underline">View</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="p-4 border-t border-gray-200 flex justify-center gap-2">
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                  <button key={p}
                    onClick={() => setFilter((f) => ({ ...f, page: p }))}
                    className={`w-8 h-8 rounded-full text-sm font-semibold ${filter.page === p ? 'bg-luxury-dark text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

export default AdminOrdersPage
