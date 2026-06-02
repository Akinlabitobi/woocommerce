import React, { FC, useEffect, useState } from 'react'
import AdminLayout from '@/components/layout/AdminLayout'
import Link from 'next/link'

const AdminCustomersPage: FC = () => {
  const [users, setUsers] = useState<any[]>([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 })
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUsers()
  }, [page, roleFilter])

  const fetchUsers = async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: page.toString(), limit: '20' })
    if (search) params.append('search', search)
    if (roleFilter) params.append('role', roleFilter)
    try {
      const res = await fetch(`/api/admin/users?${params}`, {})
      const data = await res.json()
      if (data.success) { setUsers(data.data); setPagination(data.pagination) }
    } catch {}
    setLoading(false)
  }

  const updateRole = async (userId: string, role: string) => {
    await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role }),
    })
    fetchUsers()
  }

  const roleColors: Record<string, string> = {
    CUSTOMER: 'bg-gray-100 text-gray-700',
    STAFF: 'bg-blue-100 text-blue-700',
    ADMIN: 'bg-purple-100 text-purple-700',
    MANAGER: 'bg-orange-100 text-orange-700',
    SUPER_ADMIN: 'bg-red-100 text-red-700',
  }

  return (
    <AdminLayout>
      <div className="bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="mb-8">
            <Link href="/admin" className="text-sm text-luxury-accent hover:underline mb-2 block">← Dashboard</Link>
            <h1 className="text-4xl font-serif font-bold text-luxury-dark">Customers & Users</h1>
            <p className="text-gray-500 mt-1">{pagination.total} total users</p>
          </div>

          {/* Filters */}
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6 flex gap-3 flex-wrap">
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
              placeholder="Search by name or email..."
              className="flex-1 min-w-48 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-luxury-accent" />
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-luxury-accent">
              <option value="">All Roles</option>
              {['CUSTOMER', 'STAFF', 'ADMIN', 'MANAGER', 'SUPER_ADMIN'].map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <button onClick={fetchUsers}
              className="px-6 py-2 bg-luxury-dark text-white font-semibold rounded-lg hover:bg-gray-800 text-sm">
              Search
            </button>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-200 bg-gray-50">
                  <tr>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">User</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Phone</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Role</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Orders</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Joined</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={6} className="p-8 text-center text-gray-500">Loading...</td></tr>
                  ) : users.length === 0 ? (
                    <tr><td colSpan={6} className="p-8 text-center text-gray-500">No users found</td></tr>
                  ) : users.map((user) => (
                    <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="p-4">
                        <p className="font-semibold text-sm text-gray-900">{user.name || 'No name'}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </td>
                      <td className="p-4 text-sm text-gray-600">{user.phone || '—'}</td>
                      <td className="p-4">
                        <select value={user.role} onChange={(e) => updateRole(user.id, e.target.value)}
                          className={`text-xs font-semibold px-2 py-1 rounded-full border-0 cursor-pointer ${roleColors[user.role]}`}>
                          {['CUSTOMER', 'STAFF', 'ADMIN', 'MANAGER'].map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-4 text-sm text-gray-600">{user._count?.orders || 0}</td>
                      <td className="p-4 text-xs text-gray-500">{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td className="p-4">
                        <Link href={`/admin/orders?customer=${user.id}`} className="text-xs text-luxury-accent hover:underline">View Orders</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

export default AdminCustomersPage
