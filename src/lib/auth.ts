import { NextApiRequest, NextApiResponse } from 'next'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'bykeerah-secret-key-change-in-production'

export interface JwtPayload {
  userId: string
  email: string
  role: string
  iat?: number
  exp?: number
}

export function signToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload
  } catch {
    return null
  }
}

export function extractToken(req: NextApiRequest): string | null {
  const authHeader = req.headers.authorization
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7)
  }
  const cookie = req.cookies?.['auth-token']
  return cookie || null
}

export function getTokenPayload(req: NextApiRequest): JwtPayload | null {
  const token = extractToken(req)
  if (!token) return null
  return verifyToken(token)
}

export function isAuthenticated(req: NextApiRequest): boolean {
  return getTokenPayload(req) !== null
}

export function hasRole(req: NextApiRequest, ...roles: string[]): boolean {
  const payload = getTokenPayload(req)
  if (!payload) return false
  return roles.includes(payload.role)
}

export function withAuth(
  handler: (req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) => Promise<void>
) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const payload = getTokenPayload(req)
    if (!payload) {
      return res.status(401).json({ success: false, error: 'Unauthorized', statusCode: 401 })
    }
    return handler(req, res, payload)
  }
}

export function withRole(
  handler: (req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) => Promise<void>,
  ...requiredRoles: string[]
) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const payload = getTokenPayload(req)
    if (!payload) {
      return res.status(401).json({ success: false, error: 'Unauthorized', statusCode: 401 })
    }
    if (!requiredRoles.includes(payload.role)) {
      return res.status(403).json({ success: false, error: 'Forbidden', statusCode: 403 })
    }
    return handler(req, res, payload)
  }
}
