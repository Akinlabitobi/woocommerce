import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') return getProducts(req, res)
  if (req.method === 'POST') return createProduct(req, res)
  return res.status(405).json({ success: false, error: 'Method not allowed', statusCode: 405 })
}

async function getProducts(req: NextApiRequest, res: NextApiResponse) {
  try {
    const {
      category, search, minPrice, maxPrice, size, color,
      sort = 'createdAt', order = 'desc',
      page = '1', limit = '20',
      featured, trending, isNew,
    } = req.query

    const where: any = {}
    if (category) where.category = { slug: category as string }
    if (search) where.OR = [
      { name: { contains: search as string, mode: 'insensitive' } },
      { description: { contains: search as string, mode: 'insensitive' } },
    ]
    if (minPrice || maxPrice) {
      where.price = {}
      if (minPrice) where.price.gte = parseFloat(minPrice as string)
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string)
    }
    if (size) where.sizes = { has: size as string }
    if (color) where.colors = { has: color as string }
    if (featured === 'true') where.isFeatured = true
    if (trending === 'true') where.isTrending = true
    if (isNew === 'true') where.isNew = true

    const pageNum = parseInt(page as string)
    const pageSize = parseInt(limit as string)
    const skip = (pageNum - 1) * pageSize

    const orderBy: any = {}
    const validSorts = ['createdAt', 'price', 'name', 'rating', 'reviewCount']
    const sortField = validSorts.includes(sort as string) ? sort as string : 'createdAt'
    orderBy[sortField] = order === 'asc' ? 'asc' : 'desc'

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: { category: { select: { id: true, name: true, slug: true } } },
        orderBy,
        skip,
        take: pageSize,
      }),
      prisma.product.count({ where }),
    ])

    return res.status(200).json({
      success: true,
      data: products,
      pagination: { total, page: pageNum, pageSize, totalPages: Math.ceil(total / pageSize) },
      statusCode: 200,
    })
  } catch (error) {
    console.error('Get products error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

async function createProduct(req: NextApiRequest, res: NextApiResponse) {
  try {
    const {
      name, slug, description, longDescription, categoryId,
      price, originalPrice, cost, discount,
      images, videoUrl, sizes, colors, stock, sku,
      sizeChart, measurements, isFeatured, isNew, isTrending,
    } = req.body

    if (!name || !categoryId || price === undefined) {
      return res.status(400).json({ success: false, error: 'Name, categoryId, and price are required', statusCode: 400 })
    }

    const productSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

    const existing = await prisma.product.findUnique({ where: { slug: productSlug } })
    if (existing) {
      return res.status(409).json({ success: false, error: 'A product with this slug already exists', statusCode: 409 })
    }

    const product = await prisma.product.create({
      data: {
        name, slug: productSlug, description, longDescription, categoryId,
        price: parseFloat(price), originalPrice: originalPrice ? parseFloat(originalPrice) : null,
        cost: cost ? parseFloat(cost) : null, discount: discount ? parseFloat(discount) : 0,
        images: images || [], videoUrl, sizes: sizes || [], colors: colors || [],
        stock: stock ? parseInt(stock) : 0, sku, sizeChart, measurements,
        isFeatured: isFeatured || false, isNew: isNew !== false, isTrending: isTrending || false,
      },
      include: { category: { select: { id: true, name: true, slug: true } } },
    })

    return res.status(201).json({ success: true, data: product, message: 'Product created', statusCode: 201 })
  } catch (error) {
    console.error('Create product error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}
