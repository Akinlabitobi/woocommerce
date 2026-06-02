import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') return getOrders(req, res)
  return res.status(405).json({ success: false, error: 'Method not allowed', statusCode: 405 })
}

async function getOrders(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { page = '1', limit = '10', status, paymentStatus, customerId } = req.query
    const pageNum = parseInt(page as string)
    const pageSize = parseInt(limit as string)
    const skip = (pageNum - 1) * pageSize

    const where: any = {}
    if (customerId) where.customerId = customerId as string
    if (status) where.status = status as string
    if (paymentStatus) where.paymentStatus = paymentStatus as string

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          customer: { select: { id: true, name: true, email: true, phone: true } },
          assignedStaff: { select: { id: true, name: true, email: true } },
          items: { include: { product: { select: { id: true, name: true, images: true } } } },
          invoice: { select: { id: true, invoiceNumber: true, pdfUrl: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.order.count({ where }),
    ])

    return res.status(200).json({
      success: true,
      data: orders,
      pagination: { total, page: pageNum, pageSize, totalPages: Math.ceil(total / pageSize) },
      statusCode: 200,
    })
  } catch (error) {
    console.error('Get orders error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

export default handler
