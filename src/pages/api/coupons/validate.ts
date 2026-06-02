import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed', statusCode: 405 })
  }

  try {
    const { code, subtotal } = req.body

    if (!code) {
      return res.status(400).json({ success: false, error: 'Coupon code is required', statusCode: 400 })
    }

    const coupon = await prisma.coupon.findUnique({ where: { code: code.toUpperCase().trim() } })

    if (!coupon) {
      return res.status(404).json({ success: false, error: 'Invalid coupon code', statusCode: 404 })
    }

    if (!coupon.isActive) {
      return res.status(400).json({ success: false, error: 'This coupon is no longer active', statusCode: 400 })
    }

    const now = new Date()
    if (now < coupon.validFrom) {
      return res.status(400).json({ success: false, error: 'This coupon is not yet valid', statusCode: 400 })
    }

    if (now > coupon.validUntil) {
      return res.status(400).json({ success: false, error: 'This coupon has expired', statusCode: 400 })
    }

    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return res.status(400).json({ success: false, error: 'This coupon has reached its usage limit', statusCode: 400 })
    }

    if (coupon.minPurchase && subtotal && subtotal < coupon.minPurchase) {
      return res.status(400).json({
        success: false,
        error: `Minimum purchase of ₦${coupon.minPurchase.toLocaleString()} required for this coupon`,
        statusCode: 400,
      })
    }

    let discount = 0
    if (subtotal) {
      if (coupon.discountType === 'PERCENTAGE') {
        discount = (subtotal * coupon.discountValue) / 100
        if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount)
      } else {
        discount = coupon.discountValue
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        maxDiscount: coupon.maxDiscount,
        discount,
      },
      message: 'Coupon applied successfully',
      statusCode: 200,
    })
  } catch (error) {
    console.error('Validate coupon error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}
