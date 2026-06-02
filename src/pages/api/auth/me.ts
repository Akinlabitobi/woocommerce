import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
import { withAuth, JwtPayload } from '@/lib/auth'

async function handler(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  if (req.method === 'GET') {
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true, email: true, name: true, phone: true, whatsapp: true, wechat: true,
        profileImage: true, role: true, gender: true, dateOfBirth: true, nationality: true,
        address: true, city: true, state: true, country: true, zipCode: true, staffId: true,
        createdAt: true, updatedAt: true,
        loyaltyPoints: { select: { balance: true, lifetime: true } },
      },
    })

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found', statusCode: 404 })
    }

    return res.status(200).json({ success: true, data: user, statusCode: 200 })
  }

  if (req.method === 'PATCH') {
    const { name, phone, whatsapp, wechat, gender, dateOfBirth, nationality, address, city, state, country, zipCode } = req.body

    const user = await prisma.user.update({
      where: { id: payload.userId },
      data: {
        ...(name !== undefined && { name }),
        ...(phone !== undefined && { phone }),
        ...(whatsapp !== undefined && { whatsapp }),
        ...(wechat !== undefined && { wechat }),
        ...(gender !== undefined && { gender }),
        ...(dateOfBirth !== undefined && { dateOfBirth: new Date(dateOfBirth) }),
        ...(nationality !== undefined && { nationality }),
        ...(address !== undefined && { address }),
        ...(city !== undefined && { city }),
        ...(state !== undefined && { state }),
        ...(country !== undefined && { country }),
        ...(zipCode !== undefined && { zipCode }),
      },
      select: {
        id: true, email: true, name: true, phone: true, whatsapp: true, wechat: true,
        profileImage: true, role: true, gender: true, dateOfBirth: true, nationality: true,
        address: true, city: true, state: true, country: true, zipCode: true,
        createdAt: true, updatedAt: true,
      },
    })

    return res.status(200).json({ success: true, data: user, message: 'Profile updated', statusCode: 200 })
  }

  return res.status(405).json({ success: false, error: 'Method not allowed', statusCode: 405 })
}

export default withAuth(handler)
