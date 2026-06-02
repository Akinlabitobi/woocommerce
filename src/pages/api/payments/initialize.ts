import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
import { withAuth, JwtPayload } from '@/lib/auth'
import { convertFromNGN, EXCHANGE_RATES } from '@/lib/currencies'

async function handler(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed', statusCode: 405 })
  }

  try {
    const { orderId, paymentMethod, currency = 'USD' } = req.body

    if (!orderId || !paymentMethod) {
      return res.status(400).json({ success: false, error: 'orderId and paymentMethod are required', statusCode: 400 })
    }

    // Resolve the billing currency — fall back to NGN if unsupported
    const billingCurrency = EXCHANGE_RATES[currency] ? currency : 'NGN'

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { customer: { select: { email: true, name: true } } },
    })

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found', statusCode: 404 })
    }

    if (order.customerId !== payload.userId) {
      return res.status(403).json({ success: false, error: 'Forbidden', statusCode: 403 })
    }

    if (order.paymentStatus === 'PAID') {
      return res.status(400).json({ success: false, error: 'Order is already paid', statusCode: 400 })
    }

    // Convert NGN total to billing currency
    const displayAmount = billingCurrency === 'NGN'
      ? order.total
      : convertFromNGN(order.total, billingCurrency)
    // Smallest unit (kobo for NGN, cents for USD/GBP/EUR etc.)
    const amountSmallest = Math.round(displayAmount * 100)

    if (paymentMethod === 'PAYSTACK') {
      const paystackKey = process.env.PAYSTACK_SECRET_KEY
      if (!paystackKey) {
        return res.status(500).json({ success: false, error: 'Payment gateway not configured', statusCode: 500 })
      }

      const reference = `BK-PS-${orderId.slice(0, 8)}-${Date.now()}`

      const paystackRes = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${paystackKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: order.customer.email,
          amount: amountSmallest,
          reference,
          currency: billingCurrency,
          callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/order/success?ref=${reference}`,
          metadata: {
            orderId: order.id,
            orderNumber: order.orderNumber,
            customerId: payload.userId,
          },
        }),
      })

      const paystackData = await paystackRes.json()

      if (!paystackData.status) {
        return res.status(400).json({ success: false, error: paystackData.message || 'Payment initialization failed', statusCode: 400 })
      }

      await prisma.payment.create({
        data: {
          orderId: order.id,
          userId: payload.userId,
          amount: order.total,
          currency: 'NGN',
          status: 'UNPAID',
          paymentMethod: 'PAYSTACK',
          reference,
          paystackRef: paystackData.data.reference,
        },
      })

      return res.status(200).json({
        success: true,
        data: {
          authorizationUrl: paystackData.data.authorization_url,
          reference: paystackData.data.reference,
          accessCode: paystackData.data.access_code,
          paymentMethod: 'PAYSTACK',
        },
        statusCode: 200,
      })
    }

    if (paymentMethod === 'FLUTTERWAVE') {
      const flwKey = process.env.FLUTTERWAVE_SECRET_KEY
      if (!flwKey) {
        return res.status(500).json({ success: false, error: 'Payment gateway not configured', statusCode: 500 })
      }

      const txRef = `BK-FW-${orderId.slice(0, 8)}-${Date.now()}`

      const flwRes = await fetch('https://api.flutterwave.com/v3/payments', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${flwKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tx_ref: txRef,
          amount: displayAmount,
          currency: billingCurrency,
          redirect_url: `${process.env.NEXT_PUBLIC_APP_URL}/order/success?ref=${txRef}`,
          customer: { email: order.customer.email, name: order.customer.name },
          meta: { orderId: order.id, orderNumber: order.orderNumber },
          customizations: { title: 'ByKeerah', logo: `${process.env.NEXT_PUBLIC_APP_URL}/logo.png` },
        }),
      })

      const flwData = await flwRes.json()

      if (flwData.status !== 'success') {
        return res.status(400).json({ success: false, error: flwData.message || 'Payment initialization failed', statusCode: 400 })
      }

      await prisma.payment.create({
        data: {
          orderId: order.id,
          userId: payload.userId,
          amount: order.total,
          currency: 'NGN',
          status: 'UNPAID',
          paymentMethod: 'FLUTTERWAVE',
          reference: txRef,
          flutterRef: txRef,
        },
      })

      return res.status(200).json({
        success: true,
        data: { authorizationUrl: flwData.data.link, reference: txRef, paymentMethod: 'FLUTTERWAVE' },
        statusCode: 200,
      })
    }

    if (paymentMethod === 'BANK_TRANSFER') {
      const reference = `BK-BT-${orderId.slice(0, 8)}-${Date.now()}`

      await prisma.payment.create({
        data: {
          orderId: order.id,
          userId: payload.userId,
          amount: order.total,
          currency: 'NGN',
          status: 'UNPAID',
          paymentMethod: 'BANK_TRANSFER',
          reference,
        },
      })

      return res.status(200).json({
        success: true,
        data: {
          paymentMethod: 'BANK_TRANSFER',
          reference,
          bankDetails: {
            bankName: process.env.BANK_NAME || 'First Bank of Nigeria',
            accountName: process.env.BANK_ACCOUNT_NAME || 'ByKeerah Limited',
            accountNumber: process.env.BANK_ACCOUNT_NUMBER || '0123456789',
          },
          amount: displayAmount,
          currency: billingCurrency,
        },
        statusCode: 200,
      })
    }

    if (paymentMethod === 'DEMO') {
      const reference = `BK-DEMO-${orderId.slice(0, 8)}-${Date.now()}`

      await prisma.payment.create({
        data: {
          orderId: order.id,
          userId: payload.userId,
          amount: order.total,
          currency: 'NGN',
          status: 'UNPAID',
          paymentMethod: 'BANK_TRANSFER',
          reference,
        },
      })

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
      return res.status(200).json({
        success: true,
        data: {
          authorizationUrl: `${appUrl}/order/success?ref=${reference}&demo=1`,
          reference,
          paymentMethod: 'DEMO',
        },
        statusCode: 200,
      })
    }

    return res.status(400).json({ success: false, error: 'Unsupported payment method', statusCode: 400 })
  } catch (error) {
    console.error('Payment initialize error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

export default withAuth(handler)
