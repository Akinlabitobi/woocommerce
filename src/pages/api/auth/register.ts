import type { NextApiRequest, NextApiResponse } from 'next'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { signToken } from '@/lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed', statusCode: 405 })
  }

  try {
    const { email, password, name, phone } = req.body

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required', statusCode: 400 })
    }

    if (password.length < 8) {
      return res.status(400).json({ success: false, error: 'Password must be at least 8 characters', statusCode: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } })
    if (existing) {
      return res.status(409).json({ success: false, error: 'An account with this email already exists', statusCode: 409 })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        name: name?.trim() || null,
        phone: phone?.trim() || null,
        loyaltyPoints: { create: { balance: 0, lifetime: 0 } },
      },
    })

    const token = signToken({ userId: user.id, email: user.email, role: user.role })
    const { password: _pw, ...safeUser } = user

    return res.status(201).json({
      success: true,
      data: { user: safeUser, token },
      message: 'Account created successfully',
      statusCode: 201,
    })
  } catch (error) {
    console.error('Register error:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', statusCode: 500 })
  }
}
