import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUserFromHeaders } from "@/lib/rbac"
import { createAuditLog } from "@/lib/audit"
import { z } from "zod"

const createIssueSchema = z.object({
  title: z.string().min(5, "หัวข้อต้องมีอย่างน้อย 5 ตัวอักษร"),
  detail: z.string().min(10, "รายละเอียดต้องมีอย่างน้อย 10 ตัวอักษร"),
  category: z.string().min(1, "กรุณาเลือกหมวดหมู่"),
})

export async function POST(request: NextRequest) {
  try {
    const { userId, userRole } = getCurrentUserFromHeaders()
    const body = await request.json()
    const validatedData = createIssueSchema.parse(body)

    const issue = await prisma.issue.create({
      data: {
        userId,
        title: validatedData.title,
        detail: validatedData.detail,
        category: validatedData.category,
      },
    })

    await createAuditLog({
      actorId: userId,
      actorRole: userRole,
      action: "issue.create",
      entityType: "Issue",
      entityId: issue.id,
      meta: { title: issue.title, category: issue.category },
    })

    return NextResponse.json({ success: true, issue })
  } catch (error) {
    console.error("Error creating issue:", error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการสร้างปัญหา" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = getCurrentUserFromHeaders()
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")

    const issues = await prisma.issue.findMany({
      where: {
        userId,
        ...(status && { status: status as any }),
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ issues })
  } catch (error) {
    console.error("Error fetching issues:", error)
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการดึงข้อมูลปัญหา" }, { status: 500 })
  }
}
