import React, { FC, useEffect, useState } from 'react'
import AdminLayout from '@/components/layout/AdminLayout'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface StaffMember {
  id: string
  name: string
  email: string
  phone: string | null
  whatsapp: string | null
  role: string
  staffId: string | null
  createdAt: string
  _count: { assignedOrders: number }
}

const ROLES = ['STAFF', 'MANAGER', 'ADMIN']

const roleBadge: Record<string, string> = {
  STAFF: 'bg-blue-100 text-blue-800',
  MANAGER: 'bg-purple-100 text-purple-800',
  ADMIN: 'bg-amber-100 text-amber-800',
  SUPER_ADMIN: 'bg-red-100 text-red-800',
}

const AdminStaffPage: FC = () => {
  const [staff, setStaff] = useState<StaffMember[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [search, setSearch] = useState('')
  const [editMember, setEditMember] = useState<StaffMember | null>(null)

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    whatsapp: '',
    role: 'STAFF',
  })

  useEffect(() => {
    fetchStaff()
  }, [search])

  const fetchStaff = async () => {
    setLoading(true)
    try {
      const q = search ? `?search=${encodeURIComponent(search)}` : ''
      const res = await fetch(`/api/admin/staff${q}`)
      const data = await res.json()
      if (data.success) setStaff(data.data)
    } catch {}
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) {
      toast.error('Name, email and password are required')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/admin/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.success) {
        toast.success('Staff member registered successfully')
        setShowForm(false)
        setForm({ name: '', email: '', password: '', phone: '', whatsapp: '', role: 'STAFF' })
        fetchStaff()
      } else {
        toast.error(data.error || 'Failed to register staff')
      }
    } catch {
      toast.error('Network error')
    }
    setSubmitting(false)
  }

  const handleRemove = async (member: StaffMember) => {
    if (!confirm(`Remove ${member.name}'s staff access?`)) return
    try {
      const res = await fetch(`/api/admin/staff?id=${member.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) {
        toast.success('Staff access removed')
        fetchStaff()
      } else {
        toast.error(data.error || 'Failed')
      }
    } catch {
      toast.error('Network error')
    }
  }

  const assignToOrder = async (staffId: string, orderId: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assignedStaffId: staffId }),
    })
    const data = await res.json()
    if (data.success) toast.success('Staff assigned to order')
    else toast.error(data.error || 'Failed to assign')
  }

  return (
    <AdminLayout>
      <div className="bg-bk-light min-h-screen">
        <div className="max-w-7xl mx-auto px-4 py-10">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <Link href="/admin" className="text-sm text-bk-accent hover:underline mb-1 block">← Dashboard</Link>
              <h1 className="text-3xl font-serif font-bold text-bk-dark">Staff Management</h1>
              <p className="text-bk-mid mt-1 text-sm">{staff.length} registered staff members</p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-5 py-2.5 bg-bk-dark text-white text-sm font-semibold rounded-lg hover:bg-bk-slate transition-all"
            >
              {showForm ? 'Cancel' : '+ Register New Staff'}
            </button>
          </div>

          {/* Registration Form */}
          {showForm && (
            <div className="bg-white rounded-xl border border-bk-mist shadow-sm mb-8">
              <div className="px-6 py-5 border-b border-bk-mist">
                <h2 className="text-lg font-bold text-bk-dark">Register New Staff Member</h2>
                <p className="text-sm text-bk-mid mt-1">Create a login account with staff privileges</p>
              </div>
              <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-bk-slate uppercase tracking-wide mb-1.5">Full Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Amaka Okafor"
                    className="w-full border border-bk-mist rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-bk-dark transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-bk-slate uppercase tracking-wide mb-1.5">Email Address *</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="staff@bykeerah.com"
                    className="w-full border border-bk-mist rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-bk-dark transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-bk-slate uppercase tracking-wide mb-1.5">Password *</label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Min 8 characters"
                    className="w-full border border-bk-mist rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-bk-dark transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-bk-slate uppercase tracking-wide mb-1.5">Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full border border-bk-mist rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-bk-dark transition"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-bk-slate uppercase tracking-wide mb-1.5">Phone</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+234 800 000 0000"
                    className="w-full border border-bk-mist rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-bk-dark transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-bk-slate uppercase tracking-wide mb-1.5">WhatsApp</label>
                  <input
                    type="tel"
                    value={form.whatsapp}
                    onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                    placeholder="+234 800 000 0000"
                    className="w-full border border-bk-mist rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-bk-dark transition"
                  />
                </div>
                <div className="md:col-span-2 flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-5 py-2.5 text-sm font-semibold text-bk-slate border border-bk-mist rounded-lg hover:bg-bk-light transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 text-sm font-semibold bg-bk-dark text-white rounded-lg hover:bg-bk-slate disabled:opacity-50 transition"
                  >
                    {submitting ? 'Registering...' : 'Register Staff'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Search */}
          <div className="mb-5">
            <input
              type="text"
              placeholder="Search by name, email or staff ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-80 border border-bk-mist rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-bk-dark transition"
            />
          </div>

          {/* Staff Table */}
          <div className="bg-white rounded-xl border border-bk-mist shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-bk-mist bg-bk-light">
                  <tr>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-bk-slate uppercase tracking-wide">Staff Member</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-bk-slate uppercase tracking-wide">Staff ID</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-bk-slate uppercase tracking-wide">Contact</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-bk-slate uppercase tracking-wide">Role</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-bk-slate uppercase tracking-wide">Orders</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-bk-slate uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-12 text-center text-bk-mid text-sm">Loading...</td>
                    </tr>
                  ) : staff.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-12 text-center">
                        <p className="text-bk-mid text-sm">No staff members yet.</p>
                        <button onClick={() => setShowForm(true)} className="mt-2 text-sm text-bk-accent hover:underline">
                          Register the first staff member →
                        </button>
                      </td>
                    </tr>
                  ) : (
                    staff.map((member) => (
                      <tr key={member.id} className="border-b border-bk-light hover:bg-bk-light/50 transition-colors">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-sm text-bk-dark">{member.name || '—'}</p>
                          <p className="text-xs text-bk-mid mt-0.5">{member.email}</p>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-xs font-mono bg-bk-light text-bk-slate px-2 py-1 rounded">
                            {member.staffId || '—'}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-xs text-bk-mid">{member.phone || '—'}</p>
                          {member.whatsapp && (
                            <a
                              href={`https://wa.me/${member.whatsapp.replace(/\D/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-green-600 hover:underline"
                            >
                              WhatsApp
                            </a>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${roleBadge[member.role] || 'bg-gray-100 text-gray-700'}`}>
                            {member.role}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-sm text-bk-mid">
                          {member._count?.assignedOrders || 0} assigned
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Link
                              href={`/admin/communications?staffId=${member.id}`}
                              className="text-xs text-bk-accent hover:underline"
                            >
                              Messages
                            </Link>
                            <button
                              onClick={() => handleRemove(member)}
                              className="text-xs text-red-500 hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-6 flex flex-wrap gap-4 text-xs text-bk-mid">
            <span><strong className="text-bk-dark">STAFF</strong> — Can view and message on assigned orders</span>
            <span><strong className="text-bk-dark">MANAGER</strong> — Can assign staff and manage orders</span>
            <span><strong className="text-bk-dark">ADMIN</strong> — Full access including product management</span>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

export default AdminStaffPage
