import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUserFromHeaders, requireAdmin } from "@/lib/rbac"
import { createAuditLog } from "@/lib/audit"
import { z } from "zod"

const updateIssueSchema = z.object({
  status: z.enum(["PENDING", "IN_PROGRESS", "RESOLVED", "REJECTED"]),
  adminNote: z.string().optional(),
})

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    requireAdmin()
    const { userId, userRole } = getCurrentUserFromHeaders()
    const body = await request.json()
    const validatedData = updateIssueSchema.parse(body)

    const issue = await prisma.issue.update({
      where: { id: params.id },
      data: {
        status: validatedData.status,
      },
      include: {
        user: true,
      },
    })

    await createAuditLog({
      actorId: userId,
      actorRole: userRole,
      action: "issue.status_update",
      entityType: "Issue",
      entityId: issue.id,
      meta: {
        newStatus: validatedData.status,
        title: issue.title,
        userEmail: issue.user.email,
        adminNote: validatedData.adminNote,
      },
    })

    // TODO: Create notification for user about issue status change

    return NextResponse.json({ success: true, issue })
  } catch (error) {
    console.error("Error updating issue:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการอัปเดตปัญหา" }, { status: 500 })
  }
}
