import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { promptPayService } from "@/lib/promptpay"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const account = searchParams.get("acc")
    const amount = searchParams.get("amount")

    if (!account || !amount) {
      return NextResponse.json({ error: "กรุณาระบุเลขบัญชีและจำนวนเงิน" }, { status: 400 })
    }

    const qrCode = await promptPayService.generateQR({
      phoneNumber: account,
      amount: Number.parseFloat(amount),
    })

    return NextResponse.json({ qrCode })
  } catch (error) {
    console.error("Error generating PromptPay QR:", error)
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการสร้าง QR Code" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "กรุณาเข้าสู่ระบบก่อน" }, { status: 401 })
    }

    const body = await request.json()
    const { amount, phoneNumber, billId } = body

    if (!amount) {
      return NextResponse.json({ error: "กรุณาระบุจำนวนเงิน" }, { status: 400 })
    }

    const qrCode = await promptPayService.generateQR({
      phoneNumber: phoneNumber || "0123456789", // Default business phone
      amount: Number.parseFloat(amount),
    })

    return NextResponse.json({
      qrCode,
      amount: promptPayService.formatAmount(amount),
      billId,
    })
  } catch (error) {
    console.error("Error generating PromptPay QR:", error)
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการสร้าง QR Code" }, { status: 500 })
  }
}
