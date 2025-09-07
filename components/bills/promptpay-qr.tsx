"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, Copy, Check } from "lucide-react"
import { toast } from "react-hot-toast"
import Image from "next/image"

interface PromptPayQRProps {
  amount: number
  billId: string
  phoneNumber?: string
}

export function PromptPayQR({ amount, billId, phoneNumber }: PromptPayQRProps) {
  const [qrCode, setQrCode] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    generateQR()
  }, [amount, phoneNumber])

  const generateQR = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/promptpay/qr", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount,
          phoneNumber,
          billId,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setQrCode(data.qrCode)
      } else {
        throw new Error("Failed to generate QR code")
      }
    } catch (error) {
      console.error("Error generating QR code:", error)
      toast.error("ไม่สามารถสร้าง QR Code ได้")
    } finally {
      setLoading(false)
    }
  }

  const copyAmount = async () => {
    try {
      await navigator.clipboard.writeText(amount.toString())
      setCopied(true)
      toast.success("คัดลอกจำนวนเงินแล้ว")
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      toast.error("ไม่สามารถคัดลอกได้")
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("th-TH", {
      style: "currency",
      currency: "THB",
    }).format(amount)
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Image
            src="/placeholder.svg?height=32&width=120"
            alt="PromptPay"
            width={120}
            height={32}
            className="h-8 w-auto"
          />
        </CardTitle>
        <p className="text-sm text-muted-foreground">สแกน QR Code เพื่อชำระเงิน</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-center">
          {loading ? (
            <div className="flex items-center justify-center w-64 h-64 border-2 border-dashed border-muted-foreground/25 rounded-lg">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : qrCode ? (
            <div className="p-4 bg-white rounded-lg border">
              <Image
                src={qrCode || "/placeholder.svg"}
                alt="PromptPay QR Code"
                width={256}
                height={256}
                className="w-64 h-64"
              />
            </div>
          ) : (
            <div className="flex items-center justify-center w-64 h-64 border-2 border-dashed border-muted-foreground/25 rounded-lg">
              <p className="text-muted-foreground">ไม่สามารถสร้าง QR Code ได้</p>
            </div>
          )}
        </div>

        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <span className="text-2xl font-bold text-primary">{formatCurrency(amount)}</span>
            <Button variant="ghost" size="sm" onClick={copyAmount} className="h-6 w-6 p-0">
              {copied ? <Check className="h-3 w-3 text-green-600" /> : <Copy className="h-3 w-3" />}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">คลิกเพื่อคัดลอกจำนวนเงิน</p>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <h4 className="font-medium text-yellow-800 mb-2">วิธีการชำระเงิน:</h4>
          <ol className="text-sm text-yellow-700 space-y-1">
            <li>1. เปิดแอปธนาคารหรือแอป PromptPay</li>
            <li>2. เลือกโอนเงินผ่าน QR Code</li>
            <li>3. สแกน QR Code ด้านบน</li>
            <li>4. ตรวจสอบจำนวนเงินและยืนยันการโอน</li>
            <li>5. อัปโหลดสลิปการโอนเงิน</li>
          </ol>
        </div>

        <Button onClick={generateQR} variant="outline" className="w-full bg-transparent" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              กำลังสร้าง QR Code...
            </>
          ) : (
            "สร้าง QR Code ใหม่"
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
