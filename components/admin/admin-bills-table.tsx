"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { formatDate, formatCurrency } from "@/lib/dayjs"
import { MoreHorizontal, Eye, Check, X, Download } from "lucide-react"
import Link from "next/link"
import { Pagination } from "@/components/ui/pagination"
import toast from "react-hot-toast"
import type { Bill, Contract, User, Area } from "@prisma/client"

interface AdminBillsTableProps {
  bills: (Bill & {
    contract: Contract & {
      tenant: User
      area: Area
    }
  })[]
  currentPage: number
  totalPages: number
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

export function AdminBillsTable({ bills, currentPage, totalPages }: AdminBillsTableProps) {
  const updateBillStatus = async (billId: string, status: "PAID" | "UNPAID") => {
    try {
      const response = await fetch(`/api/admin/bills/${billId}`, {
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
              <TableHead>วันที่ออกใบแจ้งหนี้</TableHead>
              <TableHead>ผู้เช่า</TableHead>
              <TableHead>พื้นที่</TableHead>
              <TableHead>ยอดรวม</TableHead>
              <TableHead>สถานะ</TableHead>
              <TableHead>วันที่ชำระ</TableHead>
              <TableHead>หลักฐาน</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bills.map((bill) => (
              <TableRow key={bill.id}>
                <TableCell>{formatDate(bill.billingDate)}</TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">{bill.contract.tenant.username}</div>
                    <div className="text-sm text-muted-foreground">{bill.contract.contractNo}</div>
                  </div>
                </TableCell>
                <TableCell>{bill.contract.area.name}</TableCell>
                <TableCell className="font-medium">{formatCurrency(bill.total)}</TableCell>
                <TableCell>
                  <Badge className={statusColors[bill.status]}>{statusLabels[bill.status]}</Badge>
                </TableCell>
                <TableCell>{bill.paymentDate ? formatDate(bill.paymentDate) : "-"}</TableCell>
                <TableCell>
                  {bill.slipUrl ? (
                    <Button variant="outline" size="sm">
                      <Download className="mr-2 h-4 w-4" />
                      ดูสลิป
                    </Button>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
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
                        <Link href={`/admin/bills/${bill.id}`}>
                          <Eye className="mr-2 h-4 w-4" />
                          ดูรายละเอียด
                        </Link>
                      </DropdownMenuItem>
                      {bill.status === "PENDING_REVIEW" && (
                        <>
                          <DropdownMenuItem onClick={() => updateBillStatus(bill.id, "PAID")}>
                            <Check className="mr-2 h-4 w-4" />
                            อนุมัติการชำระ
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => updateBillStatus(bill.id, "UNPAID")}>
                            <X className="mr-2 h-4 w-4" />
                            ปฏิเสธการชำระ
                          </DropdownMenuItem>
                        </>
                      )}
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
