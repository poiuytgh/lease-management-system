import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { formatDate, formatCurrency } from "@/lib/dayjs"
import { QrCode, Upload, Download, ArrowLeft } from "lucide-react"
import Link from "next/link"
import type { Bill, Contract, Area } from "@prisma/client"

interface BillDetailProps {
  bill: Bill & {
    contract: Contract & {
      area: Area
    }
  }
}

const statusColors = {
  UNPAID: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  PENDING_REVIEW: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  PAID: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
}

const statusLabels = {
  UNPAID: "ยังไม่ชำระ",
  PENDING_REVIEW: "รอตรวจสอบ",
  PAID: "ชำระแล้ว",
}

export function BillDetail({ bill }: BillDetailProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button asChild variant="outline" size="sm">
          <Link href="/bills">
            <ArrowLeft className="mr-2 h-4 w-4" />
            กลับ
          </Link>
        </Button>
        <h1 className="text-3xl font-bold">รายละเอียดใบแจ้งหนี้</h1>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-xl">ใบแจ้งหนี้ประจำเดือน {formatDate(bill.billingDate)}</CardTitle>
          <Badge className={statusColors[bill.status]}>{statusLabels[bill.status]}</Badge>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">ข้อมูลสัญญา</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">สัญญาเลขที่:</span>
                  <span className="font-medium">{bill.contract.contractNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">พื้นที่:</span>
                  <span className="font-medium">{bill.contract.area.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">ขนาด:</span>
                  <span className="font-medium">{bill.contract.area.sizeSqm} ตร.ม.</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-lg">ข้อมูลการชำระ</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">วันที่ออกใบแจ้งหนี้:</span>
                  <span className="font-medium">{formatDate(bill.billingDate)}</span>
                </div>
                {bill.paymentDate && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">วันที่ชำระ:</span>
                    <span className="font-medium">{formatDate(bill.paymentDate)}</span>
                  </div>
                )}
                {bill.transactionRef && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">เลขที่อ้างอิง:</span>
                    <span className="font-medium">{bill.transactionRef}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-semibold text-lg mb-4">รายการ</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span>ค่าเช่าพื้นที่</span>
                <span className="font-medium">{formatCurrency(bill.rent)}</span>
              </div>
              {bill.water > 0 && (
                <div className="flex justify-between items-center">
                  <span>ค่าน้ำ (หน่วยละ 200)</span>
                  <span className="font-medium">{formatCurrency(bill.water)}</span>
                </div>
              )}
              {bill.electricity > 0 && (
                <div className="flex justify-between items-center">
                  <span>ค่าไฟ (หน่วยละ 5.90)</span>
                  <span className="font-medium">{formatCurrency(bill.electricity)}</span>
                </div>
              )}
              {bill.internet > 0 && (
                <div className="flex justify-between items-center">
                  <span>ค่าอินเทอร์เน็ต</span>
                  <span className="font-medium">{formatCurrency(bill.internet)}</span>
                </div>
              )}
              {bill.other > 0 && (
                <div className="flex justify-between items-center">
                  <span>ค่าใช้จ่ายอื่นๆ</span>
                  <span className="font-medium">{formatCurrency(bill.other)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between items-center text-lg font-bold">
                <span>ยอดรวมทั้งสิ้น</span>
                <span>{formatCurrency(bill.total)}</span>
              </div>
            </div>
          </div>

          {bill.status === "UNPAID" && (
            <div className="flex gap-3">
              <Button asChild>
                <Link href={`/bills/${bill.id}/payment`}>
                  <QrCode className="mr-2 h-4 w-4" />
                  ชำระเงิน
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={`/bills/${bill.id}/upload`}>
                  <Upload className="mr-2 h-4 w-4" />
                  อัปโหลดสลิป
                </Link>
              </Button>
            </div>
          )}

          {bill.slipUrl && (
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">หลักฐานการโอนเงิน</p>
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                ดาวน์โหลดสลิป
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
