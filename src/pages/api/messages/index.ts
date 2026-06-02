import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
import { withAuth, JwtPayload } from '@/lib/auth'

async function handler(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  if (req.method === 'GET') return listThreads(req, res, payload)
  if (req.method === 'POST') return sendMessage(req, res, payload)
  return res.status(405).json({ success: false, error: 'Method not allowed' })
}

async function listThreads(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  try {
    const isAdmin = ['ADMIN', 'MANAGER', 'SUPER_ADMIN', 'STAFF'].includes(payload.role)

    if (isAdmin) {
      // Staff/admin: see all order threads grouped by orderId
      const messages = await prisma.message.findMany({
        distinct: ['orderId'],
        orderBy: { createdAt: 'desc' },
        include: {
          order: {
            select: {
              id: true, orderNumber: true, status: true, total: true,
              customer: { select: { id: true, name: true, email: true } },
              assignedStaff: { select: { id: true, name: true } },
            },
          },
          sender: { select: { id: true, name: true, role: true } },
        },
        take: 50,
      })

      // Count unread per order thread
      const orderIds = [...new Set(messages.map((m) => m.orderId))]
      const unreadCounts = await Promise.all(
        orderIds.map((orderId) =>
          prisma.message.count({
            where: { orderId, isRead: false, receiverId: payload.userId },
          })
        )
      )

      const threads = messages.map((m, i) => ({
        orderId: m.orderId,
        order: m.order,
        latestMessage: { content: m.content, createdAt: m.createdAt, sender: m.sender },
        unreadCount: unreadCounts[i],
      }))

      return res.status(200).json({ success: true, data: threads })
    } else {
      // Customer: only their own order threads
      const customerOrders = await prisma.order.findMany({
        where: { customerId: payload.userId },
        select: { id: true },
      })
      const orderIds = customerOrders.map((o) => o.id)

      const messages = await prisma.message.findMany({
        where: { orderId: { in: orderIds } },
        distinct: ['orderId'],
        orderBy: { createdAt: 'desc' },
        include: {
          order: {
            select: {
              id: true, orderNumber: true, status: true,
              assignedStaff: { select: { id: true, name: true } },
            },
          },
          sender: { select: { id: true, name: true, role: true } },
        },
      })

      const threads = messages.map((m) => ({
        orderId: m.orderId,
        order: m.order,
        latestMessage: { content: m.content, createdAt: m.createdAt, sender: m.sender },
      }))

      return res.status(200).json({ success: true, data: threads })
    }
  } catch (error) {
    console.error('List threads error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error' })
  }
}

async function sendMessage(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  try {
    const { orderId, content, receiverId } = req.body

    if (!orderId || !content?.trim()) {
      return res.status(400).json({ success: false, error: 'orderId and content are required' })
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { assignedStaff: true },
    })

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' })
    }

    const isAdmin = ['ADMIN', 'MANAGER', 'SUPER_ADMIN', 'STAFF'].includes(payload.role)

    // Customers can only message on their own orders
    if (!isAdmin && order.customerId !== payload.userId) {
      return res.status(403).json({ success: false, error: 'Forbidden' })
    }

    let finalReceiverId: string
    if (isAdmin) {
      finalReceiverId = receiverId || order.customerId
    } else {
      finalReceiverId = order.assignedStaffId || receiverId
      if (!finalReceiverId) {
        return res.status(400).json({ success: false, error: 'No staff assigned to this order yet' })
      }
    }

    const message = await prisma.message.create({
      data: {
        orderId,
        senderId: payload.userId,
        receiverId: finalReceiverId,
        content: content.trim(),
      },
      include: {
        sender: { select: { id: true, name: true, role: true } },
        receiver: { select: { id: true, name: true, role: true } },
      },
    })

    return res.status(201).json({ success: true, data: message })
  } catch (error) {
    console.error('Send message error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error' })
  }
}

export default withAuth(handler)
