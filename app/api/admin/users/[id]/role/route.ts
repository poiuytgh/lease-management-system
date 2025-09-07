import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUserFromHeaders, requireRole } from "@/lib/rbac"
import { createAuditLog } from "@/lib/audit"
import { z } from "zod"

const updateRoleSchema = z.object({
  role: z.enum(["ADMIN", "STAFF", "READONLY", "USER"]),
})

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    requireRole(["ADMIN"]) // Only ADMIN can change roles
    const { userId, userRole } = getCurrentUserFromHeaders()
    const body = await request.json()
    const validatedData = updateRoleSchema.parse(body)

    // Prevent users from changing their own role
    if (params.id === userId) {
      return NextResponse.json({ error: "ไม่สามารถเปลี่ยนบทบาทของตนเองได้" }, { status: 400 })
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: params.id },
    })

    if (!targetUser) {
      return NextResponse.json({ error: "ไม่พบผู้ใช้" }, { status: 404 })
    }

    const updatedUser = await prisma.user.update({
      where: { id: params.id },
      data: {
        role: validatedData.role,
      },
    })

    await createAuditLog({
      actorId: userId,
      actorRole: userRole,
      action: "role.change",
      entityType: "User",
      entityId: params.id,
      meta: {
        oldRole: targetUser.role,
        newRole: validatedData.role,
        targetEmail: targetUser.email,
      },
    })

    // TODO: Create notification for user about role change

    return NextResponse.json({ success: true, user: updatedUser })
  } catch (error) {
    console.error("Error updating user role:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการเปลี่ยนบทบาท" }, { status: 500 })
  }
}
