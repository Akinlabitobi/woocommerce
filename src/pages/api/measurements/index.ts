import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
import { withAuth, JwtPayload } from '@/lib/auth'

async function handler(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  if (req.method === 'GET') return getMeasurements(req, res, payload)
  if (req.method === 'POST') return saveMeasurement(req, res, payload)
  if (req.method === 'DELETE') return deleteMeasurement(req, res, payload)
  return res.status(405).json({ success: false, error: 'Method not allowed' })
}

async function getMeasurements(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  const measurements = await prisma.customerMeasurement.findMany({
    where: { userId: payload.userId },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  })
  return res.status(200).json({ success: true, data: measurements })
}

async function saveMeasurement(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  const {
    label, isDefault, chest, waist, hips, shoulder, armLength,
    inseam, height, weight, bustPoint, underBust, backLength,
    frontLength, dressLength, notes,
  } = req.body

  // If setting as default, unset others
  if (isDefault) {
    await prisma.customerMeasurement.updateMany({
      where: { userId: payload.userId },
      data: { isDefault: false },
    })
  }

  const measurement = await prisma.customerMeasurement.create({
    data: {
      userId: payload.userId,
      label: label || 'My Measurements',
      isDefault: isDefault || false,
      chest: chest ?? null, waist: waist ?? null, hips: hips ?? null,
      shoulder: shoulder ?? null, armLength: armLength ?? null, inseam: inseam ?? null,
      height: height ?? null, weight: weight ?? null, bustPoint: bustPoint ?? null,
      underBust: underBust ?? null, backLength: backLength ?? null,
      frontLength: frontLength ?? null, dressLength: dressLength ?? null,
      notes: notes ?? null,
    },
  })

  return res.status(201).json({ success: true, data: measurement })
}

async function deleteMeasurement(req: NextApiRequest, res: NextApiResponse, payload: JwtPayload) {
  const { id } = req.query
  const measurement = await prisma.customerMeasurement.findUnique({ where: { id: id as string } })
  if (!measurement || measurement.userId !== payload.userId) {
    return res.status(404).json({ success: false, error: 'Not found' })
  }
  await prisma.customerMeasurement.delete({ where: { id: id as string } })
  return res.status(200).json({ success: true, message: 'Deleted' })
}

export default withAuth(handler)
