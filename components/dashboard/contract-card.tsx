import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatDate, formatCurrency } from "@/lib/dayjs"
import { FileText, Download, CreditCard } from "lucide-react"
import Link from "next/link"
import type { Contract, Area, Bill } from "@prisma/client"

interface ContractCardProps {
  contract: Contract & {
    area: Area
    bills: Bill[]
  }
}

const statusColors = {
  ACTIVE: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  EXPIRING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  EXPIRED: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  TERMINATED: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
  RENEWED: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  DRAFT: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
}

const statusLabels = {
  ACTIVE: "ใช้งานอยู่",
  EXPIRING: "ใกล้หมดอายุ",
  EXPIRED: "หมดอายุแล้ว",
  TERMINATED: "ยกเลิกแล้ว",
  RENEWED: "ต่ออายุแล้ว",
  DRAFT: "ร่าง",
}

export function ContractCard({ contract }: ContractCardProps) {
  const unpaidBills = contract.bills.filter((bill) => bill.status === "UNPAID").length

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-semibold">สัญญาเลขที่ {contract.contractNo}</CardTitle>
        <Badge className={statusColors[contract.status]}>{statusLabels[contract.status]}</Badge>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div>
              <span className="text-sm text-muted-foreground">พื้นที่: </span>
              <span className="font-medium">{contract.area.name}</span>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">ขนาด: </span>
              <span className="font-medium">{contract.area.sizeSqm} ตร.ม.</span>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">ค่าเช่า: </span>
              <span className="font-medium">{formatCurrency(contract.rentAmount)}/เดือน</span>
            </div>
          </div>
          <div className="space-y-2">
            <div>
              <span className="text-sm text-muted-foreground">วันที่เริ่ม: </span>
              <span className="font-medium">{formatDate(contract.startDate)}</span>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">วันที่สิ้นสุด: </span>
              <span className="font-medium">{formatDate(contract.endDate)}</span>
            </div>
            {unpaidBills > 0 && (
              <div>
                <span className="text-sm text-destructive">ค้างชำระ: {unpaidBills} ใบ</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <Button asChild variant="outline" size="sm">
            <Link href={`/contracts/${contract.id}`}>
              <FileText className="mr-2 h-4 w-4" />
              ดูรายละเอียด
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={`/bills?contract=${contract.id}`}>
              <CreditCard className="mr-2 h-4 w-4" />
              ใบแจ้งหนี้
            </Link>
          </Button>
          {contract.termsUrl && (
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              ดาวน์โหลด PDF
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
