import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUserFromHeaders, requireAdmin } from "@/lib/rbac"
import { createAuditLog } from "@/lib/audit"
import { z } from "zod"

const updateBillSchema = z.object({
  status: z.enum(["UNPAID", "PENDING_REVIEW", "PAID"]),
})

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    requireAdmin()
    const { userId, userRole } = getCurrentUserFromHeaders()
    const body = await request.json()
    const validatedData = updateBillSchema.parse(body)

    const bill = await prisma.bill.update({
      where: { id: params.id },
      data: {
        status: validatedData.status,
        ...(validatedData.status === "PAID" && { paymentDate: new Date() }),
      },
      include: {
        contract: {
          include: {
            tenant: true,
          },
        },
      },
    })

    await createAuditLog({
      actorId: userId,
      actorRole: userRole,
      action: "bill.status_update",
      entityType: "Bill",
      entityId: bill.id,
      meta: {
        oldStatus: "PENDING_REVIEW",
        newStatus: validatedData.status,
        contractNo: bill.contract.contractNo,
        tenantEmail: bill.contract.tenant.email,
      },
    })

    // TODO: Create notification for tenant about bill status change

    return NextResponse.json({ success: true, bill })
  } catch (error) {
    console.error("Error updating bill:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการอัปเดตใบแจ้งหนี้" }, { status: 500 })
  }
}
