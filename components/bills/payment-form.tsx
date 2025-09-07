"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { formatCurrency } from "@/lib/dayjs"
import { ArrowLeft, Copy, Check } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import type { Bill, Contract, Area } from "@prisma/client"

interface PaymentFormProps {
  bill: Bill & {
    contract: Contract & {
      area: Area
    }
  }
}

export function PaymentForm({ bill }: PaymentFormProps) {
  const [copied, setCopied] = useState(false)
  const promptPayNumber = "0123456789" // This would come from settings

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy text: ", err)
    }
  }

  // Generate QR code URL (in a real app, this would be generated server-side)
  const qrCodeUrl = `/api/promptpay/qr?acc=${promptPayNumber}&amount=${bill.total}`

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button asChild variant="outline" size="sm">
          <Link href={`/bills/${bill.id}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            กลับ
          </Link>
        </Button>
        <h1 className="text-3xl font-bold">ชำระเงิน</h1>
      </div>

      <Alert>
        <AlertDescription className="text-center text-lg font-semibold">กรุณาเลือกช่องทางการชำระเงิน</AlertDescription>
      </Alert>

      <Card>
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <Image src="/placeholder.svg?height=40&width=120" alt="PromptPay" width={120} height={40} />
            พร้อมเพย์
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <div className="text-sm text-muted-foreground mb-2">ยอดเงินที่ต้องชำระ</div>
            <div className="text-3xl font-bold text-primary">{formatCurrency(bill.total)}</div>
          </div>

          <div className="flex justify-center">
            <div className="bg-white p-4 rounded-lg border">
              <Image
                src={qrCodeUrl || "/placeholder.svg"}
                alt="PromptPay QR Code"
                width={200}
                height={200}
                className="mx-auto"
                onError={(e) => {
                  // Fallback to placeholder if QR generation fails
                  e.currentTarget.src = "/placeholder.svg?height=200&width=200"
                }}
              />
            </div>
          </div>

          <div className="text-center space-y-2">
            <div className="text-sm text-muted-foreground">หรือโอนเงินไปยังเลขที่</div>
            <div className="flex items-center justify-center gap-2">
              <span className="font-mono text-lg font-semibold">{promptPayNumber}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(promptPayNumber)}
                className="h-8 w-8 p-0"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <Alert>
            <AlertDescription>
              <div className="space-y-2">
                <div className="font-semibold">วิธีการชำระเงิน:</div>
                <ol className="list-decimal list-inside space-y-1 text-sm">
                  <li>สแกน QR Code ด้วยแอปธนาคารของคุณ</li>
                  <li>ตรวจสอบยอดเงินให้ถูกต้อง</li>
                  <li>ยืนยันการโอนเงิน</li>
                  <li>อัปโหลดหลักฐานการโอนเงิน</li>
                </ol>
              </div>
            </AlertDescription>
          </Alert>

          <div className="flex gap-3">
            <Button asChild className="flex-1">
              <Link href={`/bills/${bill.id}/upload`}>อัปโหลดหลักฐานการโอน</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
