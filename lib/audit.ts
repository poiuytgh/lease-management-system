import { prisma } from "@/lib/prisma"
import type { Role } from "@prisma/client"

interface AuditLogData {
  actorId?: string
  actorRole?: Role
  action: string
  entityType: string
  entityId: string
  meta?: Record<string, any>
}

export async function createAuditLog(data: AuditLogData) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: data.actorId,
        actorRole: data.actorRole,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId,
        meta: data.meta || {},
      },
    })
  } catch (error) {
    console.error("Failed to create audit log:", error)
  }
}

export function getAuditLogs(entityType?: string, entityId?: string) {
  return prisma.auditLog.findMany({
    where: {
      ...(entityType && { entityType }),
      ...(entityId && { entityId }),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  })
}
