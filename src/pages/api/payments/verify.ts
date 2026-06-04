import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
import { withAuth, JwtPayload } from '@/lib/auth'
import { sendInvoiceEmails } from '@/lib/email'

async function handler(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed', statusCode: 405 })
  }

  try {
    const { reference } = req.body

    if (!reference) {
      return res.status(400).json({ success: false, error: 'Payment reference is required', statusCode: 400 })
    }

    const payment = await prisma.payment.findUnique({
      where: { reference },
      include: { order: true },
    })

    if (!payment) {
      return res.status(404).json({ success: false, error: 'Payment not found', statusCode: 404 })
    }

    if (payment.userId !== payload.userId && !['ADMIN', 'MANAGER', 'SUPER_ADMIN'].includes(payload.role)) {
      return res.status(403).json({ success: false, error: 'Forbidden', statusCode: 403 })
    }

    if (payment.status === 'PAID') {
      return res.status(200).json({ success: true, data: { verified: true, payment }, statusCode: 200 })
    }

    let verified = false

    // DEMO payment — mark paid instantly, no external gateway
    if (reference.startsWith('BK-DEMO-')) {
      await prisma.$transaction(async (tx) => {
        await tx.payment.update({ where: { id: payment.id }, data: { status: 'PAID' } })
        await tx.order.update({ where: { id: payment.orderId! }, data: { status: 'CONFIRMED', paymentStatus: 'PAID' } })
        await createInvoiceAndNotify(tx, payment.orderId!)
      })
      verified = true
    }

    if (payment.paymentMethod === 'PAYSTACK' && !verified) {
      const paystackKey = process.env.PAYSTACK_SECRET_KEY
      if (!paystackKey) {
        return res.status(500).json({ success: false, error: 'Payment gateway not configured', statusCode: 500 })
      }

      const verifyRes = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
        headers: { Authorization: `Bearer ${paystackKey}` },
      })
      const verifyData = await verifyRes.json()
      verified = verifyData.status && verifyData.data?.status === 'success'

      if (verified) {
        await prisma.$transaction(async (tx) => {
          await tx.payment.update({ where: { id: payment.id }, data: { status: 'PAID', transactionId: verifyData.data.id?.toString() } })
          await tx.order.update({ where: { id: payment.orderId! }, data: { status: 'CONFIRMED', paymentStatus: 'PAID' } })
          await createInvoiceAndNotify(tx, payment.orderId!)
        })
      }
    }

    if (payment.paymentMethod === 'FLUTTERWAVE' && !verified) {
      const flwKey = process.env.FLUTTERWAVE_SECRET_KEY
      if (!flwKey) {
        return res.status(500).json({ success: false, error: 'Payment gateway not configured', statusCode: 500 })
      }

      const verifyRes = await fetch(`https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${reference}`, {
        headers: { Authorization: `Bearer ${flwKey}` },
      })
      const verifyData = await verifyRes.json()
      verified = verifyData.status === 'success' && verifyData.data?.status === 'successful'

      if (verified) {
        await prisma.$transaction(async (tx) => {
          await tx.payment.update({ where: { id: payment.id }, data: { status: 'PAID', transactionId: verifyData.data.id?.toString() } })
          await tx.order.update({ where: { id: payment.orderId! }, data: { status: 'CONFIRMED', paymentStatus: 'PAID' } })
          await createInvoiceAndNotify(tx, payment.orderId!)
        })
      }
    }

    const updatedPayment = await prisma.payment.findUnique({ where: { id: payment.id } })
    return res.status(200).json({ success: true, data: { verified, payment: updatedPayment }, statusCode: 200 })
  } catch (error) {
    console.error('Payment verify error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

async function createInvoiceAndNotify(tx: any, orderId: string) {
  const existing = await tx.invoice.findUnique({ where: { orderId } })
  if (existing) return

  const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
  await tx.invoice.create({ data: { orderId, invoiceNumber } })

  const order = await tx.order.findUnique({
    where: { id: orderId },
    include: {
      customer: { select: { name: true, email: true, phone: true } },
      items: { include: { product: { select: { name: true } } } },
    },
  })
  if (!order) return

  // Auto-assign staff member with fewest orders
  if (!order.assignedStaffId) {
    const staffMember = await tx.user.findFirst({
      where: { role: { in: ['STAFF', 'MANAGER'] } },
      orderBy: { assignedOrders: { _count: 'asc' } },
    })
    if (staffMember) {
      await tx.order.update({ where: { id: orderId }, data: { assignedStaffId: staffMember.id } })
      await tx.message.create({
        data: {
          orderId,
          senderId: staffMember.id,
          receiverId: order.customerId,
          content: `Hi ${order.customer?.name || 'there'} 👋 I'm ${staffMember.name}, your dedicated ByKeerah stylist for order ${order.orderNumber}. I'll be guiding you through every step — measurements, production, and delivery. Feel free to message me anytime!`,
        },
      })
    }
  }

  // Send invoice emails asynchronously so failure doesn't block the response
  setImmediate(async () => {
    try {
      const addr = order.shippingAddress ? JSON.parse(order.shippingAddress) : {}
      await sendInvoiceEmails({
        orderNumber: order.orderNumber,
        invoiceNumber,
        invoiceDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }),
        customerName: order.customer?.name || order.email,
        customerEmail: order.customer?.email || order.email,
        customerPhone: order.customer?.phone || order.phone,
        shippingAddress: addr,
        items: order.items.map((i: any) => ({
          name: i.product?.name || 'Item',
          quantity: i.quantity,
          size: i.size,
          color: i.color,
          unitPrice: i.unitPrice,
          totalPrice: i.totalPrice,
        })),
        subtotal: order.subtotal,
        shippingCost: order.shippingCost,
        discount: order.discount,
        tax: order.tax,
        total: order.total,
      })
    } catch (err) {
      console.error('[Invoice email] Failed:', err)
    }
  })
}

export default withAuth(handler)
