"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { formatDateTime } from "@/lib/dayjs"
import { MoreHorizontal, Eye, Shield, UserX } from "lucide-react"
import Link from "next/link"
import { Pagination } from "@/components/ui/pagination"
import toast from "react-hot-toast"
import Swal from "sweetalert2"
import type { User, Contract } from "@prisma/client"

interface UsersTableProps {
  users: (User & {
    contracts: Contract[]
    _count: {
      contracts: number
      issues: number
    }
  })[]
  currentPage: number
  totalPages: number
  currentUser: User
}

const roleColors = {
  ADMIN: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  STAFF: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  READONLY: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  USER: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
}

const roleLabels = {
  ADMIN: "ผู้ดูแลระบบ",
  STAFF: "เจ้าหน้าที่",
  READONLY: "อ่านอย่างเดียว",
  USER: "ผู้ใช้ทั่วไป",
}

export function UsersTable({ users, currentPage, totalPages, currentUser }: UsersTableProps) {
  const changeUserRole = async (userId: string, newRole: string) => {
    const result = await Swal.fire({
      title: "ยืนยันการเปลี่ยนบทบาท",
      text: `คุณต้องการเปลี่ยนบทบาทผู้ใช้เป็น ${roleLabels[newRole as keyof typeof roleLabels]} ใช่หรือไม่?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
    })

    if (result.isConfirmed) {
      try {
        const response = await fetch(`/api/admin/users/${userId}/role`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ role: newRole }),
        })

        if (!response.ok) {
          throw new Error("เกิดข้อผิดพลาดในการเปลี่ยนบทบาท")
        }

        toast.success("เปลี่ยนบทบาทเรียบร้อยแล้ว")
        window.location.reload()
      } catch (error) {
        toast.error("เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง")
      }
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ผู้ใช้</TableHead>
              <TableHead>บทบาท</TableHead>
              <TableHead>สัญญาเช่า</TableHead>
              <TableHead>ปัญหาที่แจ้ง</TableHead>
              <TableHead>วันที่สมัคร</TableHead>
              <TableHead>ติดต่อ</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.avatarUrl || ""} alt={user.username} />
                      <AvatarFallback>{user.username.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{user.username}</div>
                      <div className="text-sm text-muted-foreground">{user.email}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={roleColors[user.role]}>{roleLabels[user.role]}</Badge>
                </TableCell>
                <TableCell>
                  <div className="text-center">
                    <div className="font-medium">{user._count.contracts}</div>
                    <div className="text-xs text-muted-foreground">สัญญา</div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-center">
                    <div className="font-medium">{user._count.issues}</div>
                    <div className="text-xs text-muted-foreground">ปัญหา</div>
                  </div>
                </TableCell>
                <TableCell>{formatDateTime(user.createdAt)}</TableCell>
                <TableCell>
                  <div className="text-sm">
                    {user.phone && <div>📞 {user.phone}</div>}
                    {user.address && <div className="text-muted-foreground line-clamp-1">📍 {user.address}</div>}
                  </div>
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
                        <Link href={`/admin/users/${user.id}`}>
                          <Eye className="mr-2 h-4 w-4" />
                          ดูรายละเอียด
                        </Link>
                      </DropdownMenuItem>
                      {currentUser.role === "ADMIN" && user.id !== currentUser.id && (
                        <>
                          <DropdownMenuItem onClick={() => changeUserRole(user.id, "ADMIN")}>
                            <Shield className="mr-2 h-4 w-4" />
                            ตั้งเป็น Admin
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => changeUserRole(user.id, "STAFF")}>
                            <Shield className="mr-2 h-4 w-4" />
                            ตั้งเป็น Staff
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => changeUserRole(user.id, "USER")}>
                            <UserX className="mr-2 h-4 w-4" />
                            ตั้งเป็น User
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
