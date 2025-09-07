"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { formatDateTime } from "@/lib/dayjs"
import { MoreHorizontal, Eye, MessageSquare } from "lucide-react"
import Link from "next/link"
import { Pagination } from "@/components/ui/pagination"
import toast from "react-hot-toast"
import type { Issue, User } from "@prisma/client"

interface AdminIssuesTableProps {
  issues: (Issue & { user: User })[]
  currentPage: number
  totalPages: number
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

export function AdminIssuesTable({ issues, currentPage, totalPages }: AdminIssuesTableProps) {
  const updateIssueStatus = async (issueId: string, status: string) => {
    try {
      const response = await fetch(`/api/admin/issues/${issueId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) {
        throw new Error("เกิดข้อผิดพลาดในการอัปเดตสถานะ")
      }

      toast.success("อัปเดตสถานะเรียบร้อยแล้ว")
      window.location.reload()
    } catch (error) {
      toast.error("เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง")
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>หัวข้อ</TableHead>
              <TableHead>ผู้แจ้ง</TableHead>
              <TableHead>หมวดหมู่</TableHead>
              <TableHead>สถานะ</TableHead>
              <TableHead>วันที่แจ้ง</TableHead>
              <TableHead>รายละเอียด</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {issues.map((issue) => (
              <TableRow key={issue.id}>
                <TableCell className="font-medium">{issue.title}</TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">{issue.user.username}</div>
                    <div className="text-sm text-muted-foreground">{issue.user.email}</div>
                  </div>
                </TableCell>
                <TableCell>{categoryLabels[issue.category as keyof typeof categoryLabels] || issue.category}</TableCell>
                <TableCell>
                  <Badge className={statusColors[issue.status]}>
                    {statusIcons[issue.status]} {statusLabels[issue.status]}
                  </Badge>
                </TableCell>
                <TableCell>{formatDateTime(issue.createdAt)}</TableCell>
                <TableCell>
                  <p className="text-sm text-muted-foreground line-clamp-2 max-w-xs">{issue.detail}</p>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/admin/issues/${issue.id}`}>
                          <Eye className="mr-2 h-4 w-4" />
                          ดูรายละเอียด
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => updateIssueStatus(issue.id, "IN_PROGRESS")}>
                        <MessageSquare className="mr-2 h-4 w-4" />
                        เริ่มดำเนินการ
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => updateIssueStatus(issue.id, "RESOLVED")}>
                        <MessageSquare className="mr-2 h-4 w-4" />
                        แก้ไขเสร็จสิ้น
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => updateIssueStatus(issue.id, "REJECTED")}>
                        <MessageSquare className="mr-2 h-4 w-4" />
                        ปฏิเสธ
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && <Pagination currentPage={currentPage} totalPages={totalPages} />}
    </div>
  )
}
