import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatDateTime } from "@/lib/dayjs"
import { Eye } from "lucide-react"
import Link from "next/link"
import type { Issue } from "@prisma/client"

interface IssueCardProps {
  issue: Issue
}

const statusColors = {
  PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  IN_PROGRESS: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  RESOLVED: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  REJECTED: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
}

const statusLabels = {
  PENDING: "รอดำเนินการ",
  IN_PROGRESS: "กำลังดำเนินการ",
  RESOLVED: "แก้ไขแล้ว",
  REJECTED: "ปฏิเสธ",
}

const statusIcons = {
  PENDING: "⏳",
  IN_PROGRESS: "🟡",
  RESOLVED: "🟢",
  REJECTED: "🔴",
}

const categoryLabels = {
  login: "เข้าสู่ระบบ",
  contract: "สัญญาเช่า",
  payment: "การชำระเงิน",
  other: "อื่นๆ",
}

export function IssueCard({ issue }: IssueCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-semibold">{issue.title}</CardTitle>
        <Badge className={statusColors[issue.status]}>
          {statusIcons[issue.status]} {statusLabels[issue.status]}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div>
            <span className="text-sm text-muted-foreground">หมวดหมู่: </span>
            <span className="font-medium">
              {categoryLabels[issue.category as keyof typeof categoryLabels] || issue.category}
            </span>
          </div>
          <div>
            <span className="text-sm text-muted-foreground">วันที่แจ้ง: </span>
            <span className="font-medium">{formatDateTime(issue.createdAt)}</span>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">{issue.detail}</p>
        </div>

        <div className="flex gap-2 mt-4">
          <Button asChild variant="outline" size="sm">
            <Link href={`/issues/${issue.id}`}>
              <Eye className="mr-2 h-4 w-4" />
              ดูรายละเอียด
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
