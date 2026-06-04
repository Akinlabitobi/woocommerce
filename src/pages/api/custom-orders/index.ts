import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
import { withAuth, JwtPayload } from '@/lib/auth'
import { logActivity } from '@/lib/activity'
import { sendWhatsApp, templates } from '@/lib/whatsapp'

const PRODUCTION_STAGES = [
  { stage: 'ORDER_RECEIVED',     label: 'Order Received' },
  { stage: 'FABRIC_SELECTED',    label: 'Fabric Selected' },
  { stage: 'FABRIC_CUT',         label: 'Fabric Cut' },
  { stage: 'SEWING',             label: 'Sewing in Progress' },
  { stage: 'QUALITY_CHECK',      label: 'Quality Check' },
  { stage: 'READY_FOR_DELIVERY', label: 'Ready for Delivery' },
  { stage: 'DELIVERED',          label: 'Delivered' },
]

async function handler(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  if (req.method === 'GET') return listCustomOrders(req, res, payload)
  if (req.method === 'POST') return createCustomOrder(req, res, payload)
  return res.status(405).json({ success: false, error: 'Method not allowed' })
}

async function listCustomOrders(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  try {
    const { page = '1', limit = '20', status } = req.query
    const pageNum = parseInt(page as string)
    const pageSize = parseInt(limit as string)

    const isAdmin = ['ADMIN', 'MANAGER', 'SUPER_ADMIN', 'STAFF'].includes(payload.role)
    const isTailor = payload.role === 'TAILOR'

    const where: any = {}
    if (!isAdmin && !isTailor) where.customerId = payload.userId
    if (isTailor) where.assignedTailorId = payload.userId
    if (status) where.status = status as string

    const [orders, total] = await Promise.all([
      prisma.customOrder.findMany({
        where,
        include: {
          customer: { select: { id: true, name: true, email: true, phone: true, whatsapp: true } },
          assignedTailor: { select: { id: true, name: true, email: true } },
          stages: { orderBy: { createdAt: 'asc' } },
          payments: { select: { id: true, amount: true, status: true, isDeposit: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (pageNum - 1) * pageSize,
        take: pageSize,
      }),
      prisma.customOrder.count({ where }),
    ])

    return res.status(200).json({
      success: true,
      data: orders,
      pagination: { total, page: pageNum, pageSize, totalPages: Math.ceil(total / pageSize) },
    })
  } catch (error) {
    console.error('List custom orders error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error' })
  }
}

async function createCustomOrder(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  try {
    const {
      designName, fabricType, fabricColor, designNotes,
      inspirationImages, measurementId, customMeasurements,
      email, phone, whatsapp, shippingAddress,
      referenceProductId,
    } = req.body

    if (!email || !phone) {
      return res.status(400).json({ success: false, error: 'Email and phone are required' })
    }

    const orderNumber = `BK-CUSTOM-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`

    const customOrder = await prisma.customOrder.create({
      data: {
        orderNumber,
        customerId: payload.userId,
        status: 'PENDING',
        paymentStatus: 'UNPAID',
        designName: designName || null,
        fabricType: fabricType || null,
        fabricColor: fabricColor || null,
        designNotes: designNotes || null,
        inspirationImages: inspirationImages || [],
        measurementId: measurementId || null,
        customMeasurements: customMeasurements ? JSON.stringify(customMeasurements) : null,
        email,
        phone,
        whatsapp: whatsapp || null,
        shippingAddress: shippingAddress ? JSON.stringify(shippingAddress) : null,
        referenceProductId: referenceProductId || null,
        // Create all production stages upfront
        stages: {
          create: PRODUCTION_STAGES.map((s, idx) => ({
            stage: s.stage,
            label: s.label,
            isCompleted: false,
          })),
        },
      },
      include: {
        stages: true,
        customer: { select: { name: true, email: true } },
      },
    })

    // Send WhatsApp confirmation
    setImmediate(async () => {
      try {
        await sendWhatsApp(
          whatsapp || phone,
          templates.customOrderReceived(orderNumber),
          { customOrderId: customOrder.id }
        )
      } catch {}
    })

    await logActivity({
      userId: payload.userId,
      action: 'ORDER_CREATED',
      entity: 'CustomOrder',
      entityId: customOrder.id,
      description: `Custom order ${orderNumber} created`,
    })

    return res.status(201).json({ success: true, data: customOrder })
  } catch (error) {
    console.error('Create custom order error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error' })
  }
}

export default withAuth(handler)
