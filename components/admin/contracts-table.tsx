"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { formatDate, formatCurrency } from "@/lib/dayjs"
import { MoreHorizontal, Eye, Edit, FileText, Trash2 } from "lucide-react"
import Link from "next/link"
import { Pagination } from "@/components/ui/pagination"
import type { Contract, User, Area } from "@prisma/client"

interface ContractsTableProps {
  contracts: (Contract & {
    tenant: User
    area: Area
    _count: {
      bills: number
    }
  })[]
  currentPage: number
  totalPages: number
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

export function ContractsTable({ contracts, currentPage, totalPages }: ContractsTableProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>เลขที่สัญญา</TableHead>
              <TableHead>ผู้เช่า</TableHead>
              <TableHead>พื้นที่</TableHead>
              <TableHead>ค่าเช่า</TableHead>
              <TableHead>วันที่เริ่ม</TableHead>
              <TableHead>วันที่สิ้นสุด</TableHead>
              <TableHead>สถานะ</TableHead>
              <TableHead>ค้างชำระ</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {contracts.map((contract) => (
              <TableRow key={contract.id}>
                <TableCell className="font-medium">{contract.contractNo}</TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">{contract.tenant.username}</div>
                    <div className="text-sm text-muted-foreground">{contract.tenant.email}</div>
                  </div>
                </TableCell>
                <TableCell>{contract.area.name}</TableCell>
                <TableCell>{formatCurrency(contract.rentAmount)}</TableCell>
                <TableCell>{formatDate(contract.startDate)}</TableCell>
                <TableCell>{formatDate(contract.endDate)}</TableCell>
                <TableCell>
                  <Badge className={statusColors[contract.status]}>{statusLabels[contract.status]}</Badge>
                </TableCell>
                <TableCell>
                  {contract._count.bills > 0 && <Badge variant="destructive">{contract._count.bills} ใบ</Badge>}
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
                        <Link href={`/admin/contracts/${contract.id}`}>
                          <Eye className="mr-2 h-4 w-4" />
                          ดูรายละเอียด
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href={`/admin/contracts/${contract.id}/edit`}>
                          <Edit className="mr-2 h-4 w-4" />
                          แก้ไข
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <FileText className="mr-2 h-4 w-4" />
                        ดาวน์โหลด PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        ลบ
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
