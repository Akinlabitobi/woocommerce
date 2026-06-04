import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).json({ success: false, error: 'Method not allowed' })

  try {
    const { page = '1', limit = '50', action, entity, userId } = req.query
    const pageNum = parseInt(page as string)
    const pageSize = parseInt(limit as string)

    const where: any = {}
    if (action) where.action = action as string
    if (entity) where.entity = entity as string
    if (userId) where.userId = userId as string

    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where,
        include: { user: { select: { id: true, name: true, email: true, role: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (pageNum - 1) * pageSize,
        take: pageSize,
      }),
      prisma.activityLog.count({ where }),
    ])

    return res.status(200).json({
      success: true,
      data: logs,
      pagination: { total, page: pageNum, pageSize, totalPages: Math.ceil(total / pageSize) },
    })
  } catch (error) {
    console.error('Activity logs error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error' })
  }
}
