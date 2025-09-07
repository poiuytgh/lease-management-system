import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatDate, formatCurrency } from "@/lib/dayjs"
import { QrCode, Upload, Eye } from "lucide-react"
import Link from "next/link"
import type { Bill, Contract, Area } from "@prisma/client"

interface BillCardProps {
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

export function BillCard({ bill }: BillCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-semibold">ใบแจ้งหนี้ประจำเดือน {formatDate(bill.billingDate)}</CardTitle>
        <Badge className={statusColors[bill.status]}>{statusLabels[bill.status]}</Badge>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div>
              <span className="text-sm text-muted-foreground">พื้นที่: </span>
              <span className="font-medium">{bill.contract.area.name}</span>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">สัญญาเลขที่: </span>
              <span className="font-medium">{bill.contract.contractNo}</span>
            </div>
          </div>
          <div className="space-y-2">
            <div>
              <span className="text-sm text-muted-foreground">ยอดรวม: </span>
              <span className="font-bold text-lg">{formatCurrency(bill.total)}</span>
            </div>
            {bill.paymentDate && (
              <div>
                <span className="text-sm text-muted-foreground">วันที่ชำระ: </span>
                <span className="font-medium">{formatDate(bill.paymentDate)}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <Button asChild variant="outline" size="sm">
            <Link href={`/bills/${bill.id}`}>
              <Eye className="mr-2 h-4 w-4" />
              ดูรายละเอียด
            </Link>
          </Button>
          {bill.status === "UNPAID" && (
            <>
              <Button asChild size="sm">
                <Link href={`/bills/${bill.id}/payment`}>
                  <QrCode className="mr-2 h-4 w-4" />
                  ชำระเงิน
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href={`/bills/${bill.id}/upload`}>
                  <Upload className="mr-2 h-4 w-4" />
                  อัปโหลดสลิป
                </Link>
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
