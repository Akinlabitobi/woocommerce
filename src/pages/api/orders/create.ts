import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
import { withAuth, JwtPayload } from '@/lib/auth'

async function handler(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed', statusCode: 405 })
  }

  try {
    const {
      items, shippingAddress, billingAddress,
      email, phone, whatsapp, wechat,
      customNotes, measurements, couponCode,
    } = req.body

    if (!items?.length) {
      return res.status(400).json({ success: false, error: 'Cart is empty', statusCode: 400 })
    }

    if (!shippingAddress || !email || !phone) {
      return res.status(400).json({ success: false, error: 'Shipping address, email and phone are required', statusCode: 400 })
    }

    // Validate and price items from DB
    const productIds = items.map((i: any) => i.productId)
    // Look up by both id and slug so cart items using slug-based ids still resolve
    const products = await prisma.product.findMany({
      where: { OR: [{ id: { in: productIds } }, { slug: { in: productIds } }] },
    })
    // Build a map keyed by both id and slug so either variant resolves
    const productMap = new Map<string, (typeof products)[0]>()
    for (const p of products) {
      productMap.set(p.id, p)
      if (p.slug) productMap.set(p.slug, p)
    }

    let subtotal = 0
    const orderItems: any[] = []

    for (const item of items) {
      const product = productMap.get(item.productId)
      if (!product) {
        return res.status(400).json({ success: false, error: `Product "${item.productId}" not found in catalogue`, statusCode: 400 })
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ success: false, error: `Insufficient stock for ${product.name}`, statusCode: 400 })
      }
      const itemTotal = product.price * item.quantity
      subtotal += itemTotal
      orderItems.push({
        productId: product.id,
        quantity: item.quantity,
        size: item.size || '',
        color: item.color || '',
        unitPrice: product.price,
        totalPrice: itemTotal,
      })
    }

    // Apply coupon
    let discount = 0
    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({ where: { code: couponCode.toUpperCase() } })
      if (coupon && coupon.isActive && new Date() <= coupon.validUntil && new Date() >= coupon.validFrom) {
        if (!coupon.minPurchase || subtotal >= coupon.minPurchase) {
          if (!coupon.usageLimit || coupon.usageCount < coupon.usageLimit) {
            if (coupon.discountType === 'PERCENTAGE') {
              discount = (subtotal * coupon.discountValue) / 100
              if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount)
            } else {
              discount = coupon.discountValue
            }
            await prisma.coupon.update({ where: { id: coupon.id }, data: { usageCount: { increment: 1 } } })
          }
        }
      }
    }

    const shippingCost = subtotal >= 50000 ? 0 : 2500
    const tax = 0
    const total = subtotal + shippingCost + tax - discount

    const orderNumber = `BK-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          customerId: payload.userId,
          email,
          phone,
          whatsapp: whatsapp || null,
          wechat: wechat || null,
          shippingAddress: JSON.stringify(shippingAddress),
          billingAddress: JSON.stringify(billingAddress || shippingAddress),
          customNotes: customNotes || null,
          measurements: measurements ? JSON.stringify(measurements) : null,
          subtotal,
          shippingCost,
          tax,
          discount,
          total,
          items: { create: orderItems },
        },
        include: {
          items: { include: { product: { select: { id: true, name: true, images: true } } } },
        },
      })

      // Deduct stock
      for (const item of orderItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        })
      }

      // Award loyalty points (1 point per ₦100 spent)
      const pointsEarned = Math.floor(total / 100)
      await tx.loyaltyPoints.upsert({
        where: { userId: payload.userId },
        update: { balance: { increment: pointsEarned }, lifetime: { increment: pointsEarned } },
        create: { userId: payload.userId, balance: pointsEarned, lifetime: pointsEarned },
      })

      return created
    })

    return res.status(201).json({
      success: true,
      data: order,
      message: 'Order created successfully',
      statusCode: 201,
    })
  } catch (error) {
    console.error('Create order error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

export default withAuth(handler)
