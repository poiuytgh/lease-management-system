import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { prisma } from "@/lib/prisma"
import { pdfGenerator } from "@/lib/pdf"
import dayjs from "@/lib/dayjs"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "กรุณาเข้าสู่ระบบก่อน" }, { status: 401 })
    }

    // Get user role from database
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
    })

    if (!dbUser) {
      return NextResponse.json({ error: "ไม่พบข้อมูลผู้ใช้" }, { status: 404 })
    }

    // Get bill with related data
    const bill = await prisma.bill.findUnique({
      where: { id: params.id },
      include: {
        contract: {
          include: {
            tenant: true,
            area: true,
          },
        },
      },
    })

    if (!bill) {
      return NextResponse.json({ error: "ไม่พบบิล" }, { status: 404 })
    }

    // Check permissions - tenant can only access their own bills
    if (dbUser.role === "USER" && bill.contract.tenantId !== user.id) {
      return NextResponse.json({ error: "คุณไม่มีสิทธิ์เข้าถึงบิลนี้" }, { status: 403 })
    }

    // Calculate due date (5th of next month)
    const dueDate = dayjs(bill.billingDate).add(1, "month").date(5).toDate()

    // Generate PDF
    const pdfBuffer = await pdfGenerator.generateBillPDF({
      billId: bill.id,
      contractNo: bill.contract.contractNo,
      tenant: {
        name: bill.contract.tenant.username,
        email: bill.contract.tenant.email,
      },
      area: {
        name: bill.contract.area.name,
      },
      billingDate: bill.billingDate,
      rent: bill.rent,
      water: bill.water,
      electricity: bill.electricity,
      internet: bill.internet,
      other: bill.other,
      total: bill.total,
      dueDate,
    })

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="bill-${bill.id}.pdf"`,
      },
    })
  } catch (error) {
    console.error("Error generating bill PDF:", error)
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการสร้าง PDF" }, { status: 500 })
  }
}
