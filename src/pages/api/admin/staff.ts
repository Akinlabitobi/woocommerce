import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') return createStaff(req, res)
  if (req.method === 'GET') return listStaff(req, res)
  if (req.method === 'PATCH') return updateStaff(req, res)
  if (req.method === 'DELETE') return removeStaff(req, res)
  return res.status(405).json({ success: false, error: 'Method not allowed' })
}

async function createStaff(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { name, email, password, phone, whatsapp, role = 'STAFF' } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Name, email and password are required' })
    }

    const allowed = ['STAFF', 'MANAGER', 'ADMIN']
    if (!allowed.includes(role)) {
      return res.status(400).json({ success: false, error: 'Invalid role' })
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return res.status(409).json({ success: false, error: 'Email already in use' })
    }

    const hashed = await bcrypt.hash(password, 12)
    const staffId = `BK-STAFF-${Date.now().toString(36).toUpperCase()}`

    const staff = await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
        phone: phone || null,
        whatsapp: whatsapp || null,
        role,
        staffId,
      },
      select: {
        id: true, name: true, email: true, phone: true,
        whatsapp: true, role: true, staffId: true, createdAt: true,
      },
    })

    return res.status(201).json({ success: true, data: staff })
  } catch (error) {
    console.error('Create staff error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error' })
  }
}

async function listStaff(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { search } = req.query
    const where: any = {
      role: { in: ['STAFF', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'] },
    }

    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
        { staffId: { contains: search as string, mode: 'insensitive' } },
      ]
    }

    const staff = await prisma.user.findMany({
      where,
      select: {
        id: true, name: true, email: true, phone: true,
        whatsapp: true, role: true, staffId: true, createdAt: true,
        _count: { select: { assignedOrders: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return res.status(200).json({ success: true, data: staff })
  } catch (error) {
    console.error('List staff error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error' })
  }
}

async function updateStaff(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { staffId: id, name, phone, whatsapp, role } = req.body
    if (!id) return res.status(400).json({ success: false, error: 'staffId is required' })

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(phone !== undefined && { phone }),
        ...(whatsapp !== undefined && { whatsapp }),
        ...(role && { role }),
      },
      select: { id: true, name: true, email: true, role: true, staffId: true },
    })

    return res.status(200).json({ success: true, data: updated })
  } catch (error) {
    console.error('Update staff error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error' })
  }
}

async function removeStaff(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { id } = req.query
    if (!id) return res.status(400).json({ success: false, error: 'id is required' })

    await prisma.user.update({
      where: { id: id as string },
      data: { role: 'CUSTOMER', staffId: null },
    })

    return res.status(200).json({ success: true, message: 'Staff access removed' })
  } catch (error) {
    console.error('Remove staff error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error' })
  }
}
