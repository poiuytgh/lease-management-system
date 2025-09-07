import { headers } from "next/headers"
import type { Role } from "@prisma/client"

export function getCurrentUserFromHeaders() {
  const headersList = headers()
  const userId = headersList.get("x-user-id")
  const userRole = headersList.get("x-user-role") as Role

  if (!userId || !userRole) {
    throw new Error("ไม่พบข้อมูลผู้ใช้")
  }

  return { userId, userRole }
}

export function requireRole(allowedRoles: Role[]) {
  const { userRole } = getCurrentUserFromHeaders()

  if (!allowedRoles.includes(userRole)) {
    throw new Error("คุณไม่มีสิทธิ์ทำรายการนี้")
  }
}

export function requireAdmin() {
  requireRole(["ADMIN", "STAFF"])
}

export function requireReadAccess() {
  requireRole(["ADMIN", "STAFF", "READONLY"])
}
