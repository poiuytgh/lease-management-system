import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUserFromHeaders } from "@/lib/rbac"
import { createAuditLog } from "@/lib/audit"
import { z } from "zod"

const updateProfileSchema = z.object({
  username: z.string().min(3, "ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร"),
  phone: z.string().optional(),
  address: z.string().optional(),
})

export async function PATCH(request: NextRequest) {
  try {
    const { userId, userRole } = getCurrentUserFromHeaders()
    const body = await request.json()
    const validatedData = updateProfileSchema.parse(body)

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        username: validatedData.username,
        phone: validatedData.phone || null,
        address: validatedData.address || null,
      },
    })

    await createAuditLog({
      actorId: userId,
      actorRole: userRole,
      action: "profile.update",
      entityType: "User",
      entityId: userId,
      meta: { username: user.username },
    })

    return NextResponse.json({ success: true, user })
  } catch (error) {
    console.error("Error updating profile:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการอัปเดตโปรไฟล์" }, { status: 500 })
  }
}
