import React, { FC, useEffect, useRef, useState } from 'react'
import AdminLayout from '@/components/layout/AdminLayout'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface Thread {
  orderId: string
  order: {
    id: string
    orderNumber: string
    status: string
    total: number
    customer: { id: string; name: string; email: string } | null
    assignedStaff: { id: string; name: string } | null
  }
  latestMessage: { content: string; createdAt: string; sender: { name: string; role: string } }
  unreadCount: number
}

interface Message {
  id: string
  content: string
  createdAt: string
  sender: { id: string; name: string; role: string }
}

interface Staff {
  id: string
  name: string
  staffId: string | null
}

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  CONFIRMED: 'bg-blue-100 text-blue-700',
  PROCESSING: 'bg-purple-100 text-purple-700',
  SHIPPED: 'bg-indigo-100 text-indigo-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
}

const AdminCommunicationsPage: FC = () => {
  const [threads, setThreads] = useState<Thread[]>([])
  const [activeThread, setActiveThread] = useState<{ orderId: string; order: Thread['order'] } | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [loadingThreads, setLoadingThreads] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [staffList, setStaffList] = useState<Staff[]>([])
  const [assigningStaff, setAssigningStaff] = useState(false)
  const [filter, setFilter] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchThreads()
    fetchStaff()
    const interval = setInterval(fetchThreads, 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (activeThread) {
      fetchMessages(activeThread.orderId)
    }
  }, [activeThread])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const fetchThreads = async () => {
    try {
      const res = await fetch('/api/messages')
      const data = await res.json()
      if (data.success) setThreads(data.data)
    } catch {}
    setLoadingThreads(false)
  }

  const fetchMessages = async (orderId: string) => {
    setLoadingMessages(true)
    try {
      const res = await fetch(`/api/messages/${orderId}`)
      const data = await res.json()
      if (data.success) {
        setMessages(data.data.messages)
        // Refresh unread counts
        fetchThreads()
      }
    } catch {}
    setLoadingMessages(false)
  }

  const fetchStaff = async () => {
    try {
      const res = await fetch('/api/admin/staff')
      const data = await res.json()
      if (data.success) setStaffList(data.data)
    } catch {}
  }

  const handleSend = async () => {
    if (!newMessage.trim() || !activeThread || sending) return
    setSending(true)
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: activeThread.orderId,
          content: newMessage.trim(),
          receiverId: activeThread.order.customer?.id,
        }),
      })
      const data = await res.json()
      if (data.success) {
        setNewMessage('')
        setMessages((prev) => [...prev, data.data])
      } else {
        toast.error(data.error || 'Failed to send')
      }
    } catch {
      toast.error('Network error')
    }
    setSending(false)
  }

  const handleAssignStaff = async (orderId: string, staffId: string) => {
    setAssigningStaff(true)
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignedStaffId: staffId || null }),
      })
      const data = await res.json()
      if (data.success) {
        toast.success('Staff assigned')
        fetchThreads()
        if (activeThread?.orderId === orderId) {
          const staff = staffList.find((s) => s.id === staffId)
          setActiveThread((prev) =>
            prev ? { ...prev, order: { ...prev.order, assignedStaff: staff ? { id: staff.id, name: staff.name } : null } } : prev
          )
        }
      } else {
        toast.error(data.error || 'Failed to assign')
      }
    } catch {
      toast.error('Network error')
    }
    setAssigningStaff(false)
  }

  const handleResendInvoice = async (orderId: string) => {
    try {
      const res = await fetch(`/api/invoices/${orderId}`, { method: 'POST' })
      const data = await res.json()
      if (data.success) toast.success('Invoice resent to client and admin')
      else toast.error(data.error || 'Failed to resend invoice')
    } catch {
      toast.error('Network error')
    }
  }

  const filtered = threads.filter((t) => {
    if (!filter) return true
    const q = filter.toLowerCase()
    return (
      t.order.orderNumber.toLowerCase().includes(q) ||
      t.order.customer?.name?.toLowerCase().includes(q) ||
      t.order.customer?.email?.toLowerCase().includes(q)
    )
  })

  const totalUnread = threads.reduce((sum, t) => sum + (t.unreadCount || 0), 0)

  return (
    <AdminLayout>
      <div className="bg-bk-light min-h-screen">
        <div className="max-w-7xl mx-auto px-4 py-8">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <Link href="/admin" className="text-sm text-bk-accent hover:underline mb-1 block">← Dashboard</Link>
              <h1 className="text-3xl font-serif font-bold text-bk-dark">
                Communications
                {totalUnread > 0 && (
                  <span className="ml-3 inline-flex items-center justify-center w-6 h-6 bg-red-500 text-white text-xs font-bold rounded-full">
                    {totalUnread}
                  </span>
                )}
              </h1>
              <p className="text-bk-mid text-sm mt-1">Client-staff messaging hub — all order conversations</p>
            </div>
          </div>

          <div className="flex h-[calc(100vh-220px)] gap-5 min-h-[500px]">

            {/* Thread List */}
            <div className="w-80 flex-shrink-0 bg-white rounded-xl border border-bk-mist shadow-sm flex flex-col overflow-hidden">
              <div className="p-4 border-b border-bk-mist">
                <input
                  type="text"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Search by order or client..."
                  className="w-full text-sm border border-bk-mist rounded-lg px-3 py-2 focus:outline-none focus:border-bk-dark transition"
                />
              </div>

              <div className="flex-1 overflow-y-auto">
                {loadingThreads ? (
                  <div className="p-6 text-center text-bk-mid text-sm">Loading conversations...</div>
                ) : filtered.length === 0 ? (
                  <div className="p-6 text-center text-bk-mid text-sm">No conversations yet</div>
                ) : (
                  filtered.map((thread) => (
                    <button
                      key={thread.orderId}
                      onClick={() => setActiveThread({ orderId: thread.orderId, order: thread.order })}
                      className={`w-full text-left px-4 py-3.5 border-b border-bk-light hover:bg-bk-light/70 transition-colors ${
                        activeThread?.orderId === thread.orderId ? 'bg-bk-mist/30 border-l-2 border-l-bk-dark' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <span className="text-sm font-semibold text-bk-dark truncate">{thread.order.orderNumber}</span>
                        {thread.unreadCount > 0 && (
                          <span className="flex-shrink-0 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                            {thread.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-bk-mid truncate mb-1">
                        {thread.order.customer?.name || thread.order.customer?.email || 'Unknown client'}
                      </p>
                      <p className="text-xs text-bk-slate line-clamp-1 italic">
                        {thread.latestMessage?.sender?.name}: {thread.latestMessage?.content}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[thread.order.status] || 'bg-gray-100 text-gray-600'}`}>
                          {thread.order.status}
                        </span>
                        {thread.order.assignedStaff && (
                          <span className="text-xs text-bk-mid">👤 {thread.order.assignedStaff.name}</span>
                        )}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Chat Panel */}
            <div className="flex-1 bg-white rounded-xl border border-bk-mist shadow-sm flex flex-col overflow-hidden">
              {!activeThread ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                  <div className="w-16 h-16 bg-bk-light rounded-full flex items-center justify-center mb-4 text-2xl">
                    💬
                  </div>
                  <h3 className="text-lg font-semibold text-bk-dark mb-2">Select a conversation</h3>
                  <p className="text-sm text-bk-mid max-w-xs">
                    Click any order thread on the left to view messages and communicate with clients.
                  </p>
                </div>
              ) : (
                <>
                  {/* Chat Header */}
                  <div className="px-5 py-4 border-b border-bk-mist bg-bk-light/50">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-bk-dark">{activeThread.order.orderNumber}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[activeThread.order.status] || 'bg-gray-100'}`}>
                            {activeThread.order.status}
                          </span>
                        </div>
                        <p className="text-sm text-bk-mid mt-0.5">
                          Client: <strong>{activeThread.order.customer?.name || '—'}</strong> ({activeThread.order.customer?.email})
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                        {/* Assign Staff */}
                        <select
                          value={activeThread.order.assignedStaff?.id || ''}
                          onChange={(e) => handleAssignStaff(activeThread.orderId, e.target.value)}
                          disabled={assigningStaff}
                          className="text-xs border border-bk-mist rounded-lg px-2 py-1.5 focus:outline-none focus:border-bk-dark transition max-w-[160px]"
                        >
                          <option value="">Assign staff...</option>
                          {staffList.map((s) => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                        {/* View Invoice */}
                        <a
                          href={`/api/invoices/${activeThread.orderId}?format=html`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs px-3 py-1.5 border border-bk-mist rounded-lg text-bk-dark hover:bg-bk-light transition"
                        >
                          View Invoice
                        </a>
                        <button
                          onClick={() => handleResendInvoice(activeThread.orderId)}
                          className="text-xs px-3 py-1.5 bg-bk-accent text-white rounded-lg hover:opacity-90 transition"
                        >
                          Resend Invoice
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    {loadingMessages ? (
                      <div className="text-center text-bk-mid text-sm py-8">Loading messages...</div>
                    ) : messages.length === 0 ? (
                      <div className="text-center py-12">
                        <p className="text-bk-mid text-sm">No messages yet.</p>
                        <p className="text-xs text-bk-slate mt-1">Start the conversation by sending the first message below.</p>
                      </div>
                    ) : (
                      messages.map((msg) => {
                        const isStaff = ['ADMIN', 'MANAGER', 'SUPER_ADMIN', 'STAFF'].includes(msg.sender.role)
                        return (
                          <div key={msg.id} className={`flex ${isStaff ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[70%] ${isStaff ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                              <span className="text-xs text-bk-mid px-1">
                                {isStaff ? 'You' : msg.sender.name}
                              </span>
                              <div
                                className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                                  isStaff
                                    ? 'bg-bk-dark text-white rounded-tr-sm'
                                    : 'bg-bk-light text-bk-dark rounded-tl-sm border border-bk-mist'
                                }`}
                              >
                                {msg.content}
                              </div>
                              <span className="text-xs text-bk-slate px-1">
                                {new Date(msg.createdAt).toLocaleString('en-NG', { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}
                              </span>
                            </div>
                          </div>
                        )
                      })
                    )}
                    <div ref={bottomRef} />
                  </div>

                  {/* Input */}
                  <div className="px-5 py-4 border-t border-bk-mist bg-bk-light/30">
                    <div className="flex gap-3 items-end">
                      <textarea
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault()
                            handleSend()
                          }
                        }}
                        placeholder="Type a message to the client... (Enter to send)"
                        rows={2}
                        className="flex-1 border border-bk-mist rounded-xl px-4 py-2.5 text-sm resize-none focus:outline-none focus:border-bk-dark transition"
                      />
                      <button
                        onClick={handleSend}
                        disabled={sending || !newMessage.trim()}
                        className="px-5 py-2.5 bg-bk-dark text-white text-sm font-semibold rounded-xl hover:bg-bk-slate disabled:opacity-40 transition-all flex-shrink-0"
                      >
                        {sending ? '...' : 'Send'}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

export default AdminCommunicationsPage
