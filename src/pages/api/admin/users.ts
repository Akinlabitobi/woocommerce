import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') return getUsers(req, res)
  if (req.method === 'PATCH') return updateUser(req, res)
  return res.status(405).json({ success: false, error: 'Method not allowed', statusCode: 405 })
}

async function getUsers(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { role, search, page = '1', limit = '20' } = req.query
    const pageNum = parseInt(page as string)
    const pageSize = parseInt(limit as string)
    const skip = (pageNum - 1) * pageSize

    const where: any = {}
    if (role) where.role = role as string
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
        { phone: { contains: search as string, mode: 'insensitive' } },
      ]
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true, email: true, name: true, phone: true, whatsapp: true,
          role: true, profileImage: true, staffId: true, createdAt: true,
          _count: { select: { orders: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.user.count({ where }),
    ])

    return res.status(200).json({
      success: true,
      data: users,
      pagination: { total, page: pageNum, pageSize, totalPages: Math.ceil(total / pageSize) },
      statusCode: 200,
    })
  } catch (error) {
    console.error('Get users error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

async function updateUser(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { userId, role, staffId } = req.body
    if (!userId) return res.status(400).json({ success: false, error: 'userId is required', statusCode: 400 })

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(role && { role }),
        ...(staffId !== undefined && { staffId }),
      },
      select: { id: true, email: true, name: true, role: true, staffId: true },
    })

    return res.status(200).json({ success: true, data: user, message: 'User updated', statusCode: 200 })
  } catch (error) {
    console.error('Update user error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}

export default handler
