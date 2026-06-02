import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query
  const productId = id as string

  if (req.method === 'GET') return getProduct(req, res, productId)
  if (req.method === 'PUT') return updateProduct(req, res, productId)
  if (req.method === 'DELETE') return deleteProduct(req, res, productId)
  return res.status(405).json({ success: false, error: 'Method not allowed', statusCode: 405 })
}

async function getProduct(req: NextApiRequest, res: NextApiResponse, productId: string) {
  try {
    const product = await prisma.product.findFirst({
      where: productId.includes('-')
        ? { slug: productId }
        : { OR: [{ id: productId }, { slug: productId }] },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        variants: true,
        reviews: {
          include: { user: { select: { id: true, name: true, profileImage: true } } },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    })

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found', statusCode: 404 })
    }

    return res.status(200).json({ success: true, data: product, statusCode: 200 })
  } catch (error) {
    console.error('Get product error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

async function updateProduct(req: NextApiRequest, res: NextApiResponse, productId: string) {
  try {
    const {
      name, slug, description, longDescription, categoryId,
      price, originalPrice, cost, discount,
      images, videoUrl, sizes, colors, stock, sku,
      sizeChart, measurements, isFeatured, isNew, isTrending,
    } = req.body

    const product = await prisma.product.update({
      where: { id: productId },
      data: {
        ...(name !== undefined && { name }),
        ...(slug !== undefined && { slug }),
        ...(description !== undefined && { description }),
        ...(longDescription !== undefined && { longDescription }),
        ...(categoryId !== undefined && { categoryId }),
        ...(price !== undefined && { price: parseFloat(price) }),
        ...(originalPrice !== undefined && { originalPrice: parseFloat(originalPrice) }),
        ...(cost !== undefined && { cost: parseFloat(cost) }),
        ...(discount !== undefined && { discount: parseFloat(discount) }),
        ...(images !== undefined && { images }),
        ...(videoUrl !== undefined && { videoUrl }),
        ...(sizes !== undefined && { sizes }),
        ...(colors !== undefined && { colors }),
        ...(stock !== undefined && { stock: parseInt(stock) }),
        ...(sku !== undefined && { sku }),
        ...(sizeChart !== undefined && { sizeChart }),
        ...(measurements !== undefined && { measurements }),
        ...(isFeatured !== undefined && { isFeatured }),
        ...(isNew !== undefined && { isNew }),
        ...(isTrending !== undefined && { isTrending }),
      },
      include: { category: { select: { id: true, name: true, slug: true } } },
    })

    return res.status(200).json({ success: true, data: product, message: 'Product updated', statusCode: 200 })
  } catch (error) {
    console.error('Update product error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

async function deleteProduct(req: NextApiRequest, res: NextApiResponse, productId: string) {
  try {
    await prisma.product.delete({ where: { id: productId } })
    return res.status(200).json({ success: true, message: 'Product deleted', statusCode: 200 })
  } catch (error) {
    console.error('Delete product error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}
