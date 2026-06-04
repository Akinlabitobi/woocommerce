import { prisma } from './prisma'
import type { ActivityAction } from '@prisma/client'

export async function logActivity(params: {
  userId?: string
  action: ActivityAction
  entity: string
  entityId?: string
  description: string
  meta?: Record<string, unknown>
  ipAddress?: string
}) {
  try {
    await prisma.activityLog.create({
      data: {
        userId: params.userId ?? null,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId ?? null,
        description: params.description,
        meta: params.meta ? JSON.stringify(params.meta) : null,
        ipAddress: params.ipAddress ?? null,
      },
    })
  } catch (e) {
    // Never let logging break the main flow
    console.error('[ActivityLog] Failed to write:', e)
  }
}
