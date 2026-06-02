import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
import { withRole, JwtPayload } from '@/lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') return getCategories(req, res)
  if (req.method === 'POST') return withRole(createCategory, 'ADMIN', 'MANAGER', 'SUPER_ADMIN')(req, res)
  return res.status(405).json({ success: false, error: 'Method not allowed', statusCode: 405 })
}

async function getCategories(req: NextApiRequest, res: NextApiResponse) {
  try {
    const categories = await prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    })
    return res.status(200).json({ success: true, data: categories, statusCode: 200 })
  } catch (error) {
    console.error('Get categories error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

async function createCategory(req: NextApiRequest, res: NextApiResponse, _payload: JwtPayload) {
  try {
    const { name, slug, description, image } = req.body
    if (!name) return res.status(400).json({ success: false, error: 'Name is required', statusCode: 400 })

    const categorySlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const category = await prisma.category.create({ data: { name, slug: categorySlug, description, image } })
    return res.status(201).json({ success: true, data: category, message: 'Category created', statusCode: 201 })
  } catch (error) {
    console.error('Create category error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}
