import React, { FC, useEffect, useState } from 'react'
import AdminLayout from '@/components/layout/AdminLayout'
import Link from 'next/link'
const AdminDashboardPage: FC = () => {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/stats')
      const data = await res.json()
      if (data.success) setStats(data.data)
    } catch {}
    setLoading(false)
  }

  const s = stats?.stats

  const statusColor: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    CONFIRMED: 'bg-blue-100 text-blue-800',
    PROCESSING: 'bg-purple-100 text-purple-800',
    SHIPPED: 'bg-indigo-100 text-indigo-800',
    DELIVERED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-red-100 text-red-800',
  }

  return (
    <AdminLayout>
      <div>
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-serif font-bold text-luxury-dark">Dashboard</h1>
        </div>

          {loading ? (
            <div className="text-center py-20 text-gray-500">Loading...</div>
          ) : (
            <>
              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                {[
                  { label: 'Total Revenue', value: `$${(s?.totalRevenue || 0).toLocaleString()}`, sub: `$${(s?.monthRevenue || 0).toLocaleString()} this month`, change: s?.monthRevenueChange },
                  { label: 'Total Orders', value: (s?.totalOrders || 0).toLocaleString(), sub: `${s?.monthOrders || 0} this month`, change: s?.monthOrdersChange },
                  { label: 'Customers', value: (s?.totalCustomers || 0).toLocaleString(), sub: `${s?.monthCustomers || 0} new this month` },
                  { label: 'Pending Orders', value: (s?.pendingOrders || 0).toLocaleString(), sub: 'Needs attention', highlight: (s?.pendingOrders || 0) > 0 },
                ].map((stat) => (
                  <div key={stat.label} className={`p-6 rounded-lg shadow-sm border ${stat.highlight ? 'bg-yellow-50 border-yellow-200' : 'bg-white border-gray-200'}`}>
                    <p className="text-gray-600 text-sm font-medium mb-2">{stat.label}</p>
                    <p className="text-3xl font-bold text-luxury-dark mb-1">{stat.value}</p>
                    <p className="text-xs text-gray-500">{stat.sub}</p>
                    {stat.change !== undefined && (
                      <p className={`text-xs font-semibold mt-1 ${stat.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {stat.change >= 0 ? '+' : ''}{stat.change}% vs last month
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Orders */}
                <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-luxury-dark">Recent Orders</h2>
                    <Link href="/admin/orders" className="text-luxury-accent text-sm font-semibold hover:underline">View All →</Link>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-100 text-left">
                          <th className="p-4 text-xs font-semibold text-gray-500 uppercase">Order</th>
                          <th className="p-4 text-xs font-semibold text-gray-500 uppercase">Customer</th>
                          <th className="p-4 text-xs font-semibold text-gray-500 uppercase">Amount</th>
                          <th className="p-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(stats?.recentOrders || []).map((order: any) => (
                          <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50">
                            <td className="p-4">
                              <Link href={`/admin/orders/${order.id}`} className="font-semibold text-luxury-dark hover:text-luxury-accent text-sm">
                                {order.orderNumber}
                              </Link>
                            </td>
                            <td className="p-4 text-sm text-gray-600">{order.customer?.name || order.email}</td>
                            <td className="p-4 font-semibold text-sm">${order.total?.toLocaleString()}</td>
                            <td className="p-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColor[order.status] || 'bg-gray-100 text-gray-800'}`}>
                                {order.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                        {!stats?.recentOrders?.length && (
                          <tr><td colSpan={4} className="p-8 text-center text-gray-500">No orders yet</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Top Sellers */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-bold text-luxury-dark mb-4">Top Sellers</h3>
                  <div className="space-y-4">
                    {(stats?.topProducts || []).map((p: any) => (
                      <div key={p.productId} className="flex items-center justify-between pb-3 border-b border-gray-100 last:border-0">
                        <div>
                          <p className="font-semibold text-sm text-gray-900">{p.product?.name || 'Product'}</p>
                          <p className="text-xs text-gray-500">{p._sum?.quantity} sold</p>
                        </div>
                        <p className="text-sm font-bold text-luxury-dark">${p.product?.price?.toLocaleString()}</p>
                      </div>
                    ))}
                    {!stats?.topProducts?.length && <p className="text-sm text-gray-500">No sales yet</p>}
                  </div>
                </div>
              </div>
            </>
          )}
      </div>
    </AdminLayout>
  )
}

export default AdminDashboardPage
