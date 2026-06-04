import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
import { withAuth, JwtPayload } from '@/lib/auth'
import { logActivity } from '@/lib/activity'
import { notifyCustomStageUpdate, notifyBalanceRequired } from '@/lib/whatsapp'

async function handler(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  if (req.method === 'GET') return getCustomOrder(req, res, payload)
  if (req.method === 'PATCH') return updateCustomOrder(req, res, payload)
  return res.status(405).json({ success: false, error: 'Method not allowed' })
}

async function getCustomOrder(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  try {
    const { id } = req.query
    const order = await prisma.customOrder.findUnique({
      where: { id: id as string },
      include: {
        customer: { select: { id: true, name: true, email: true, phone: true, whatsapp: true } },
        assignedTailor: { select: { id: true, name: true, email: true, specialization: true } },
        stages: { orderBy: { createdAt: 'asc' } },
        payments: true,
        messages: {
          include: {
            sender: { select: { id: true, name: true, role: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    })

    if (!order) return res.status(404).json({ success: false, error: 'Order not found' })

    const isAdmin = ['ADMIN', 'MANAGER', 'SUPER_ADMIN', 'STAFF'].includes(payload.role)
    const isTailor = payload.role === 'TAILOR' && order.assignedTailorId === payload.userId
    const isOwner = order.customerId === payload.userId

    if (!isAdmin && !isTailor && !isOwner) {
      return res.status(403).json({ success: false, error: 'Forbidden' })
    }

    return res.status(200).json({ success: true, data: order })
  } catch (error) {
    console.error('Get custom order error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error' })
  }
}

async function updateCustomOrder(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  try {
    const { id } = req.query
    const {
      status, assignedTailorId, quotedPrice, depositAmount,
      balanceDue, estimatedCompletion, stageUpdate,
    } = req.body

    const order = await prisma.customOrder.findUnique({
      where: { id: id as string },
      include: { stages: true },
    })
    if (!order) return res.status(404).json({ success: false, error: 'Order not found' })

    const isAdmin = ['ADMIN', 'MANAGER', 'SUPER_ADMIN', 'STAFF'].includes(payload.role)
    const isTailor = payload.role === 'TAILOR' && order.assignedTailorId === payload.userId

    if (!isAdmin && !isTailor) {
      return res.status(403).json({ success: false, error: 'Forbidden' })
    }

    const updateData: any = {}
    if (status) updateData.status = status
    if (assignedTailorId !== undefined) updateData.assignedTailorId = assignedTailorId
    if (quotedPrice !== undefined) updateData.quotedPrice = quotedPrice
    if (depositAmount !== undefined) {
      updateData.depositAmount = depositAmount
      updateData.total = depositAmount * 2 // default: deposit = 50%
      updateData.balanceDue = depositAmount
    }
    if (balanceDue !== undefined) updateData.balanceDue = balanceDue
    if (estimatedCompletion) updateData.estimatedCompletion = new Date(estimatedCompletion)
    if (status === 'DELIVERED') updateData.deliveredAt = new Date()

    // Update production stage if provided
    if (stageUpdate?.stage) {
      await prisma.productionStage.updateMany({
        where: { customOrderId: id as string, stage: stageUpdate.stage },
        data: {
          isCompleted: true,
          notes: stageUpdate.notes || null,
          photos: stageUpdate.photos || [],
          completedBy: payload.userId,
          completedAt: new Date(),
        },
      })

      // WhatsApp notification for stage update
      setImmediate(async () => {
        try {
          await notifyCustomStageUpdate(
            { id: order.id, orderNumber: order.orderNumber, phone: order.phone, whatsapp: order.whatsapp },
            stageUpdate.label || stageUpdate.stage,
            stageUpdate.notes
          )
        } catch {}
      })
    }

    // If balance is being requested, notify customer
    if (status === 'BALANCE_REQUESTED' && order.balanceDue) {
      setImmediate(async () => {
        try {
          await notifyBalanceRequired({
            id: order.id,
            orderNumber: order.orderNumber,
            phone: order.phone,
            whatsapp: order.whatsapp,
            balanceDue: order.balanceDue!,
          })
        } catch {}
      })
    }

    const updated = await prisma.customOrder.update({
      where: { id: id as string },
      data: updateData,
      include: {
        stages: true,
        assignedTailor: { select: { id: true, name: true, email: true } },
      },
    })

    await logActivity({
      userId: payload.userId,
      action: 'ORDER_UPDATED',
      entity: 'CustomOrder',
      entityId: id as string,
      description: `Custom order ${order.orderNumber} updated`,
      meta: { status, stageUpdate },
    })

    return res.status(200).json({ success: true, data: updated })
  } catch (error) {
    console.error('Update custom order error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error' })
  }
}

export default withAuth(handler)
