"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { formatCurrency } from "@/lib/dayjs"
import { MoreHorizontal, Eye, Edit, Trash2 } from "lucide-react"
import Link from "next/link"
import type { Area, Contract, User } from "@prisma/client"

interface AreasTableProps {
  areas: (Area & {
    contracts: (Contract & { tenant: User })[]
  })[]
}

const statusColors = {
  AVAILABLE: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  OCCUPIED: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  MAINTENANCE: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
}

const statusLabels = {
  AVAILABLE: "ว่าง",
  OCCUPIED: "ใช้งานอยู่",
  MAINTENANCE: "ซ่อมแซม",
}

export function AreasTable({ areas }: AreasTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ชื่อพื้นที่</TableHead>
            <TableHead>อาคาร</TableHead>
            <TableHead>ชั้น</TableHead>
            <TableHead>ขนาด (ตร.ม.)</TableHead>
            <TableHead>ราคาเช่า</TableHead>
            <TableHead>สถานะ</TableHead>
            <TableHead>ผู้เช่าปัจจุบัน</TableHead>
            <TableHead className="w-[70px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {areas.map((area) => {
            const currentTenant = area.contracts[0]?.tenant
            return (
              <TableRow key={area.id}>
                <TableCell className="font-medium">{area.name}</TableCell>
                <TableCell>{area.building || "-"}</TableCell>
                <TableCell>{area.floor || "-"}</TableCell>
                <TableCell>{area.sizeSqm ? `${area.sizeSqm} ตร.ม.` : "-"}</TableCell>
                <TableCell>{area.basePrice ? formatCurrency(area.basePrice) : "-"}</TableCell>
                <TableCell>
                  <Badge className={statusColors[area.status as keyof typeof statusColors]}>
                    {statusLabels[area.status as keyof typeof statusLabels] || area.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {currentTenant ? (
                    <div>
                      <div className="font-medium">{currentTenant.username}</div>
                      <div className="text-sm text-muted-foreground">{currentTenant.email}</div>
                    </div>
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
                        <Link href={`/admin/areas/${area.id}`}>
                          <Eye className="mr-2 h-4 w-4" />
                          ดูรายละเอียด
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href={`/admin/areas/${area.id}/edit`}>
                          <Edit className="mr-2 h-4 w-4" />
                          แก้ไข
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        ลบ
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
