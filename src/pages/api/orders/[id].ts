import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'

async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query
  const orderId = id as string

  if (req.method === 'GET') return getOrder(req, res, orderId)
  if (req.method === 'PATCH') return updateOrder(req, res, orderId)
  return res.status(405).json({ success: false, error: 'Method not allowed', statusCode: 405 })
}

async function getOrder(req: NextApiRequest, res: NextApiResponse, orderId: string) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        customer: { select: { id: true, name: true, email: true, phone: true, whatsapp: true } },
        assignedStaff: { select: { id: true, name: true, email: true, phone: true } },
        items: { include: { product: { select: { id: true, name: true, images: true, slug: true } } } },
        payments: true,
        invoice: true,
      },
    })

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found', statusCode: 404 })
    }

    return res.status(200).json({ success: true, data: order, statusCode: 200 })
  } catch (error) {
    console.error('Get order error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

async function updateOrder(req: NextApiRequest, res: NextApiResponse, orderId: string) {
  try {
    const { status, assignedStaffId, trackingNumber, estimatedDelivery, customNotes } = req.body

    const validStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'READY_FOR_PICKUP', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED']
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status', statusCode: 400 })
    }

    const order = await prisma.order.update({
      where: { id: orderId },
      data: {
        ...(status && { status }),
        ...(assignedStaffId !== undefined && { assignedStaffId }),
        ...(trackingNumber !== undefined && { trackingNumber }),
        ...(estimatedDelivery !== undefined && { estimatedDelivery: new Date(estimatedDelivery) }),
        ...(customNotes !== undefined && { customNotes }),
        ...(status === 'DELIVERED' && { deliveredAt: new Date() }),
      },
      include: {
        customer: { select: { id: true, name: true, email: true, phone: true } },
        assignedStaff: { select: { id: true, name: true, email: true } },
        items: { include: { product: { select: { id: true, name: true, images: true } } } },
      },
    })

    return res.status(200).json({ success: true, data: order, message: 'Order updated', statusCode: 200 })
  } catch (error) {
    console.error('Update order error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

export default handler
