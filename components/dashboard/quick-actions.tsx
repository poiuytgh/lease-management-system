import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, CreditCard, AlertTriangle } from "lucide-react"
import Link from "next/link"

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>การดำเนินการด่วน</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button asChild variant="outline" className="w-full justify-start bg-transparent">
          <Link href="/contracts">
            <FileText className="mr-2 h-4 w-4" />
            ดูสัญญาเช่าทั้งหมด
          </Link>
        </Button>
        <Button asChild variant="outline" className="w-full justify-start bg-transparent">
          <Link href="/bills">
            <CreditCard className="mr-2 h-4 w-4" />
            ชำระค่าเช่า
          </Link>
        </Button>
        <Button asChild variant="outline" className="w-full justify-start bg-transparent">
          <Link href="/issues/new">
            <AlertTriangle className="mr-2 h-4 w-4" />
            แจ้งปัญหาใหม่
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}

