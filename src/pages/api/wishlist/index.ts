import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
import { withAuth, JwtPayload } from '@/lib/auth'

async function handler(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  if (req.method === 'GET') return getWishlist(req, res, payload)
  if (req.method === 'POST') return addToWishlist(req, res, payload)
  if (req.method === 'DELETE') return removeFromWishlist(req, res, payload)
  return res.status(405).json({ success: false, error: 'Method not allowed', statusCode: 405 })
}

async function getWishlist(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  try {
    const wishlist = await prisma.wishlist.findUnique({
      where: { userId: payload.userId },
      include: {
        items: {
          include: { product: { include: { category: { select: { id: true, name: true, slug: true } } } } },
          orderBy: { addedAt: 'desc' },
        },
      },
    })

    return res.status(200).json({ success: true, data: wishlist?.items || [], statusCode: 200 })
  } catch (error) {
    console.error('Get wishlist error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

async function addToWishlist(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  try {
    const { productId } = req.body
    if (!productId) return res.status(400).json({ success: false, error: 'productId is required', statusCode: 400 })

    const product = await prisma.product.findUnique({ where: { id: productId } })
    if (!product) return res.status(404).json({ success: false, error: 'Product not found', statusCode: 404 })

    const wishlist = await prisma.wishlist.upsert({
      where: { userId: payload.userId },
      create: { userId: payload.userId },
      update: {},
    })

    await prisma.wishlistItem.upsert({
      where: { wishlistId_productId: { wishlistId: wishlist.id, productId } },
      create: { wishlistId: wishlist.id, productId },
      update: {},
    })

    return res.status(200).json({ success: true, message: 'Added to wishlist', statusCode: 200 })
  } catch (error) {
    console.error('Add to wishlist error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

async function removeFromWishlist(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  try {
    const { productId } = req.query
    if (!productId) return res.status(400).json({ success: false, error: 'productId is required', statusCode: 400 })

    const wishlist = await prisma.wishlist.findUnique({ where: { userId: payload.userId } })
    if (!wishlist) return res.status(200).json({ success: true, message: 'Removed from wishlist', statusCode: 200 })

    await prisma.wishlistItem.deleteMany({
      where: { wishlistId: wishlist.id, productId: productId as string },
    })

    return res.status(200).json({ success: true, message: 'Removed from wishlist', statusCode: 200 })
  } catch (error) {
    console.error('Remove from wishlist error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

export default withAuth(handler)
