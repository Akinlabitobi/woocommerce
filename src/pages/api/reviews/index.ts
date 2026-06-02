import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
import { withAuth, getTokenPayload, JwtPayload } from '@/lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') return getReviews(req, res)
  if (req.method === 'POST') return withAuth(createReview)(req, res)
  return res.status(405).json({ success: false, error: 'Method not allowed', statusCode: 405 })
}

async function getReviews(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { productId, page = '1', limit = '10' } = req.query
    if (!productId) return res.status(400).json({ success: false, error: 'productId is required', statusCode: 400 })

    const pageNum = parseInt(page as string)
    const pageSize = parseInt(limit as string)
    const skip = (pageNum - 1) * pageSize

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { productId: productId as string },
        include: { user: { select: { id: true, name: true, profileImage: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.review.count({ where: { productId: productId as string } }),
    ])

    return res.status(200).json({
      success: true,
      data: reviews,
      pagination: { total, page: pageNum, pageSize, totalPages: Math.ceil(total / pageSize) },
      statusCode: 200,
    })
  } catch (error) {
    console.error('Get reviews error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

async function createReview(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  try {
    const { productId, rating, title, content } = req.body

    if (!productId || !rating || !title) {
      return res.status(400).json({ success: false, error: 'productId, rating, and title are required', statusCode: 400 })
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, error: 'Rating must be between 1 and 5', statusCode: 400 })
    }

    // Check if user purchased this product
    const purchased = await prisma.orderItem.findFirst({
      where: {
        productId,
        order: { customerId: payload.userId, paymentStatus: 'PAID' },
      },
    })

    const review = await prisma.review.upsert({
      where: { productId_userId: { productId, userId: payload.userId } },
      create: { productId, userId: payload.userId, rating, title, content, verified: !!purchased },
      update: { rating, title, content, verified: !!purchased },
      include: { user: { select: { id: true, name: true, profileImage: true } } },
    })

    // Recalculate product rating
    const stats = await prisma.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { rating: true },
    })

    await prisma.product.update({
      where: { id: productId },
      data: { rating: stats._avg.rating || 0, reviewCount: stats._count.rating },
    })

    return res.status(201).json({ success: true, data: review, message: 'Review submitted', statusCode: 201 })
  } catch (error) {
    console.error('Create review error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}
