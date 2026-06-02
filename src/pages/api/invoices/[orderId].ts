import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
import { withAuth, JwtPayload } from '@/lib/auth'
import { sendInvoiceEmails, buildInvoiceHtml } from '@/lib/email'

async function handler(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  const { orderId } = req.query

  if (req.method === 'GET') return getInvoice(req, res, payload, orderId as string)
  if (req.method === 'POST') return resendInvoice(req, res, payload, orderId as string)
  return res.status(405).json({ success: false, error: 'Method not allowed' })
}

async function getInvoice(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload, orderId: string) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        customer: { select: { id: true, name: true, email: true, phone: true } },
        items: { include: { product: { select: { name: true } } } },
        invoice: true,
      },
    })

    if (!order) return res.status(404).json({ success: false, error: 'Order not found' })

    const isAdmin = ['ADMIN', 'MANAGER', 'SUPER_ADMIN', 'STAFF'].includes(payload.role)
    if (!isAdmin && order.customerId !== payload.userId) {
      return res.status(403).json({ success: false, error: 'Forbidden' })
    }

    if (!order.invoice) {
      return res.status(404).json({ success: false, error: 'Invoice not yet generated for this order' })
    }

    const shipping = JSON.parse(order.shippingAddress || '{}')

    const invoiceData = {
      orderNumber: order.orderNumber,
      invoiceNumber: order.invoice.invoiceNumber,
      invoiceDate: order.invoice.invoiceDate.toLocaleDateString('en-NG', {
        year: 'numeric', month: 'long', day: 'numeric',
      }),
      customerName: order.customer?.name || order.email,
      customerEmail: order.customer?.email || order.email,
      customerPhone: order.customer?.phone || order.phone,
      shippingAddress: shipping,
      items: order.items.map((item) => ({
        name: item.product?.name || 'Item',
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
      })),
      subtotal: order.subtotal,
      shippingCost: order.shippingCost,
      discount: order.discount,
      tax: order.tax,
      total: order.total,
    }

    const { format } = req.query
    if (format === 'html') {
      res.setHeader('Content-Type', 'text/html')
      return res.send(buildInvoiceHtml(invoiceData))
    }

    return res.status(200).json({
      success: true,
      data: { invoice: order.invoice, order: invoiceData },
    })
  } catch (error) {
    console.error('Get invoice error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error' })
  }
}

async function resendInvoice(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload, orderId: string) {
  try {
    const isAdmin = ['ADMIN', 'MANAGER', 'SUPER_ADMIN'].includes(payload.role)
    if (!isAdmin) return res.status(403).json({ success: false, error: 'Admin only' })

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        customer: { select: { name: true, email: true, phone: true } },
        items: { include: { product: { select: { name: true } } } },
        invoice: true,
      },
    })

    if (!order || !order.invoice) {
      return res.status(404).json({ success: false, error: 'Order or invoice not found' })
    }

    const shipping = JSON.parse(order.shippingAddress || '{}')

    await sendInvoiceEmails({
      orderNumber: order.orderNumber,
      invoiceNumber: order.invoice.invoiceNumber,
      invoiceDate: order.invoice.invoiceDate.toLocaleDateString('en-NG', {
        year: 'numeric', month: 'long', day: 'numeric',
      }),
      customerName: order.customer?.name || order.email,
      customerEmail: order.customer?.email || order.email,
      customerPhone: order.customer?.phone || order.phone,
      shippingAddress: shipping,
      items: order.items.map((item) => ({
        name: item.product?.name || 'Item',
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
      })),
      subtotal: order.subtotal,
      shippingCost: order.shippingCost,
      discount: order.discount,
      tax: order.tax,
      total: order.total,
    })

    await prisma.invoice.update({
      where: { id: order.invoice.id },
      data: { sentViaEmail: true },
    })

    return res.status(200).json({ success: true, message: 'Invoice resent successfully' })
  } catch (error) {
    console.error('Resend invoice error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error' })
  }
}

export default withAuth(handler)
