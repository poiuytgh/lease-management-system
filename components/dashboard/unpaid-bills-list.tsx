import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { formatCurrency, formatDate } from "@/lib/dayjs"
import type { Bill, Contract, Area } from "@prisma/client"

interface UnpaidBillsListProps {
  bills: (Bill & { contract: Contract & { area: Area } })[]
}

export function UnpaidBillsList({ bills }: UnpaidBillsListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>บิลที่ค้างชำระ</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {bills.length === 0 ? (
          <div className="text-muted-foreground text-sm">ไม่มีบิลค้างชำระ</div>
        ) : (
          bills.map((bill) => (
            <div key={bill.id} className="flex items-center justify-between border rounded-md px-3 py-2">
              <div className="space-y-0.5">
                <div className="font-medium">
                  {bill.contract.area.name} • {bill.contract.contractNo}
                </div>
                <div className="text-xs text-muted-foreground">รอบบิล {formatDate(bill.billingDate)}</div>
              </div>
              <div className="flex items-center gap-3">
                <div className="font-semibold">{formatCurrency(bill.total)}</div>
                <Button asChild size="sm">
                  <Link href={`/bills/${bill.id}/payment`}>ชำระเงิน</Link>
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}

