import React, { FC, useEffect, useState } from 'react'
import AdminLayout from '@/components/layout/AdminLayout'
import Link from 'next/link'
const AdminAnalyticsPage: FC = () => {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/stats')
      .then((r) => r.json())
      .then((d) => { if (d.success) setStats(d.data) })
      .finally(() => setLoading(false))
  }, [])

  const s = stats?.stats

  return (
    <AdminLayout>
      <div className="bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="mb-8">
            <Link href="/admin" className="text-sm text-luxury-accent hover:underline mb-2 block">← Dashboard</Link>
            <h1 className="text-4xl font-serif font-bold text-luxury-dark">Analytics</h1>
          </div>

          {loading ? (
            <div className="text-center py-20 text-gray-500">Loading analytics...</div>
          ) : (
            <div className="space-y-8">
              {/* Overview Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[
                  { label: 'Total Revenue', value: `₦${(s?.totalRevenue || 0).toLocaleString()}`, sub: 'All time paid' },
                  { label: 'This Month', value: `₦${(s?.monthRevenue || 0).toLocaleString()}`, sub: `${s?.monthRevenueChange >= 0 ? '+' : ''}${s?.monthRevenueChange || 0}% vs last month` },
                  { label: 'Total Orders', value: s?.totalOrders || 0, sub: `${s?.monthOrders || 0} this month` },
                  { label: 'Total Customers', value: s?.totalCustomers || 0, sub: `${s?.monthCustomers || 0} new this month` },
                ].map((card) => (
                  <div key={card.label} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <p className="text-sm text-gray-500 mb-2">{card.label}</p>
                    <p className="text-3xl font-bold text-luxury-dark mb-1">{card.value}</p>
                    <p className="text-xs text-gray-400">{card.sub}</p>
                  </div>
                ))}
              </div>

              {/* Top Products */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-luxury-dark mb-6">Top Selling Products</h2>
                {(stats?.topProducts || []).length > 0 ? (
                  <div className="space-y-4">
                    {stats.topProducts.map((p: any, i: number) => (
                      <div key={p.productId} className="flex items-center gap-4">
                        <span className="text-2xl font-bold text-gray-200 w-8">#{i + 1}</span>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{p.product?.name}</p>
                          <div className="w-full bg-gray-100 rounded-full h-2 mt-1">
                            <div
                              className="bg-luxury-accent h-2 rounded-full"
                              style={{ width: `${Math.min(100, (p._sum.quantity / (stats.topProducts[0]?._sum.quantity || 1)) * 100)}%` }}
                            />
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-sm">{p._sum.quantity} sold</p>
                          <p className="text-xs text-gray-500">₦{p.product?.price?.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No sales data yet</p>
                )}
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-luxury-dark mb-4">Order Status Overview</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Pending', value: s?.pendingOrders || 0, color: 'bg-yellow-100 text-yellow-800' },
                    { label: 'Total Orders', value: s?.totalOrders || 0, color: 'bg-blue-100 text-blue-800' },
                    { label: 'Products', value: s?.totalProducts || 0, color: 'bg-purple-100 text-purple-800' },
                    { label: 'Customers', value: s?.totalCustomers || 0, color: 'bg-green-100 text-green-800' },
                  ].map((item) => (
                    <div key={item.label} className={`p-4 rounded-xl text-center ${item.color}`}>
                      <p className="text-3xl font-bold mb-1">{item.value}</p>
                      <p className="text-sm font-medium">{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}

export default AdminAnalyticsPage
