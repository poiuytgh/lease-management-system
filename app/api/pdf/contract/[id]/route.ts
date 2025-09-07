import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { prisma } from "@/lib/prisma"
import { pdfGenerator } from "@/lib/pdf"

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

    // Get contract with related data
    const contract = await prisma.contract.findUnique({
      where: { id: params.id },
      include: {
        tenant: true,
        area: true,
      },
    })

    if (!contract) {
      return NextResponse.json({ error: "ไม่พบสัญญา" }, { status: 404 })
    }

    // Check permissions - tenant can only access their own contracts
    if (dbUser.role === "USER" && contract.tenantId !== user.id) {
      return NextResponse.json({ error: "คุณไม่มีสิทธิ์เข้าถึงสัญญานี้" }, { status: 403 })
    }

    // Generate PDF
    const pdfBuffer = await pdfGenerator.generateContractPDF({
      contractNo: contract.contractNo,
      tenant: {
        name: contract.tenant.username,
        email: contract.tenant.email,
        phone: contract.tenant.phone || undefined,
        address: contract.tenant.address || undefined,
      },
      area: {
        name: contract.area.name,
        building: contract.area.building || undefined,
        floor: contract.area.floor || undefined,
        sizeSqm: contract.area.sizeSqm || undefined,
      },
      startDate: contract.startDate,
      endDate: contract.endDate,
      rentAmount: contract.rentAmount,
      deposit: contract.deposit,
    })

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="contract-${contract.contractNo}.pdf"`,
      },
    })
  } catch (error) {
    console.error("Error generating contract PDF:", error)
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการสร้าง PDF" }, { status: 500 })
  }
}
