import type { NextApiRequest, NextApiResponse } from 'next'
import crypto from 'crypto'
import { prisma } from '@/lib/prisma'

export const config = { api: { bodyParser: false } }

async function getRawBody(req: NextApiRequest): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  try {
    const rawBody = await getRawBody(req)
    const body = JSON.parse(rawBody.toString())

    // Paystack webhook
    const paystackSignature = req.headers['x-paystack-signature'] as string
    if (paystackSignature && process.env.PAYSTACK_SECRET_KEY) {
      const hash = crypto
        .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
        .update(rawBody)
        .digest('hex')

      if (hash !== paystackSignature) {
        return res.status(401).json({ success: false, error: 'Invalid signature' })
      }

      if (body.event === 'charge.success') {
        await handlePaystackSuccess(body.data)
      }

      return res.status(200).json({ success: true })
    }

    // Flutterwave webhook
    const flwSignature = req.headers['verif-hash'] as string
    if (flwSignature && process.env.FLUTTERWAVE_WEBHOOK_HASH) {
      if (flwSignature !== process.env.FLUTTERWAVE_WEBHOOK_HASH) {
        return res.status(401).json({ success: false, error: 'Invalid signature' })
      }

      if (body.event === 'charge.completed' && body.data?.status === 'successful') {
        await handleFlutterwaveSuccess(body.data)
      }

      return res.status(200).json({ success: true })
    }

    return res.status(400).json({ success: false, error: 'Unknown webhook source' })
  } catch (error) {
    console.error('Webhook error:', error)
    return res.status(500).json({ success: false, error: 'Webhook processing failed' })
  }
}

async function handlePaystackSuccess(data: any) {
  const reference = data.reference
  const payment = await prisma.payment.findUnique({ where: { reference } })
  if (!payment || payment.status === 'PAID') return

  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: { status: 'PAID', transactionId: data.id?.toString() },
    })
    await tx.order.update({
      where: { id: payment.orderId! },
      data: { status: 'CONFIRMED', paymentStatus: 'PAID' },
    })
    const existing = await tx.invoice.findUnique({ where: { orderId: payment.orderId! } })
    if (!existing) {
      const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
      await tx.invoice.create({ data: { orderId: payment.orderId!, invoiceNumber } })
    }
  })
}

async function handleFlutterwaveSuccess(data: any) {
  const txRef = data.tx_ref
  const payment = await prisma.payment.findFirst({ where: { flutterRef: txRef } })
  if (!payment || payment.status === 'PAID') return

  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: { status: 'PAID', transactionId: data.id?.toString() },
    })
    await tx.order.update({
      where: { id: payment.orderId! },
      data: { status: 'CONFIRMED', paymentStatus: 'PAID' },
    })
    const existing = await tx.invoice.findUnique({ where: { orderId: payment.orderId! } })
    if (!existing) {
      const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
      await tx.invoice.create({ data: { orderId: payment.orderId!, invoiceNumber } })
    }
  })
}
