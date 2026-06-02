import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') return getCoupons(req, res)
  if (req.method === 'POST') return createCoupon(req, res)
  if (req.method === 'PUT') return updateCoupon(req, res)
  if (req.method === 'DELETE') return deleteCoupon(req, res)
  return res.status(405).json({ success: false, error: 'Method not allowed', statusCode: 405 })
}

async function getCoupons(req: NextApiRequest, res: NextApiResponse) {
  try {
    const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } })
    return res.status(200).json({ success: true, data: coupons, statusCode: 200 })
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

async function createCoupon(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { code, description, discountType, discountValue, maxDiscount, minPurchase, usageLimit, validFrom, validUntil } = req.body

    if (!code || !discountType || !discountValue || !validFrom || !validUntil) {
      return res.status(400).json({ success: false, error: 'Missing required fields', statusCode: 400 })
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: code.toUpperCase().trim(),
        description, discountType, discountValue: parseFloat(discountValue),
        maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null,
        minPurchase: minPurchase ? parseFloat(minPurchase) : null,
        usageLimit: usageLimit ? parseInt(usageLimit) : null,
        validFrom: new Date(validFrom), validUntil: new Date(validUntil),
      },
    })

    return res.status(201).json({ success: true, data: coupon, message: 'Coupon created', statusCode: 201 })
  } catch (error) {
    console.error('Create coupon error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

async function updateCoupon(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { id, isActive, ...rest } = req.body
    if (!id) return res.status(400).json({ success: false, error: 'id is required', statusCode: 400 })

    const coupon = await prisma.coupon.update({
      where: { id },
      data: { ...(isActive !== undefined && { isActive }), ...rest },
    })

    return res.status(200).json({ success: true, data: coupon, message: 'Coupon updated', statusCode: 200 })
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

async function deleteCoupon(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { id } = req.query
    if (!id) return res.status(400).json({ success: false, error: 'id is required', statusCode: 400 })
    await prisma.coupon.delete({ where: { id: id as string } })
    return res.status(200).json({ success: true, message: 'Coupon deleted', statusCode: 200 })
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

export default handler
