import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
import { withAuth, JwtPayload } from '@/lib/auth'

async function handler(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  const { orderId } = req.query

  if (req.method === 'GET') return getThread(req, res, payload, orderId as string)
  if (req.method === 'PATCH') return markRead(req, res, payload, orderId as string)
  return res.status(405).json({ success: false, error: 'Method not allowed' })
}

async function getThread(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload, orderId: string) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true, orderNumber: true, status: true, customerId: true,
        customer: { select: { id: true, name: true, email: true } },
        assignedStaff: { select: { id: true, name: true, staffId: true } },
      },
    })

    if (!order) return res.status(404).json({ success: false, error: 'Order not found' })

    const isAdmin = ['ADMIN', 'MANAGER', 'SUPER_ADMIN', 'STAFF'].includes(payload.role)
    if (!isAdmin && order.customerId !== payload.userId) {
      return res.status(403).json({ success: false, error: 'Forbidden' })
    }

    const messages = await prisma.message.findMany({
      where: { orderId },
      orderBy: { createdAt: 'asc' },
      include: {
        sender: { select: { id: true, name: true, role: true } },
      },
    })

    // Mark messages addressed to this user as read
    await prisma.message.updateMany({
      where: { orderId, receiverId: payload.userId, isRead: false },
      data: { isRead: true },
    })

    return res.status(200).json({ success: true, data: { order, messages } })
  } catch (error) {
    console.error('Get thread error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error' })
  }
}

async function markRead(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload, orderId: string) {
  try {
    await prisma.message.updateMany({
      where: { orderId, receiverId: payload.userId, isRead: false },
      data: { isRead: true },
    })
    return res.status(200).json({ success: true, message: 'Marked as read' })
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error' })
  }
}

export default withAuth(handler)
