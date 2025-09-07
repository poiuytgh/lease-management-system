"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LogOut, User, LayoutDashboard } from "lucide-react"
import { NotificationBell } from "@/components/notifications/notification-bell"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import type { User as PrismaUser } from "@prisma/client"

interface SiteHeaderProps {
  user: PrismaUser | null
}

export function SiteHeader({ user }: SiteHeaderProps) {
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <header className="w-full bg-black text-white shadow-md">
      <div className="container mx-auto flex justify-between items-center px-6 py-4">
        <span className="text-lg font-bold tracking-wide">ระบบสัญญาเช่าพื้นที่</span>

        <nav className="flex items-center gap-6">
          <Link href="/" className="hover:text-gray-300 transition-colors">
            หน้าหลัก
          </Link>
          <Link href="/issues" className="hover:text-gray-300 transition-colors">
            รายงานปัญหา
          </Link>
          <Link href="/contracts" className="hover:text-gray-300 transition-colors">
            สัญญาเช่า
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <NotificationBell userId={user.id} />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="h-8 w-8 rounded-full p-0 hover:bg-white/10 transition"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.avatarUrl || ""} alt={user.username} />
                      <AvatarFallback className="bg-gray-200 text-black">
                        {user.username?.[0]?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <div className="px-2 py-2">
                    <div className="text-sm font-medium leading-none">
                      {user.username}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {user.email}
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard">
                      <LayoutDashboard className="mr-2 h-4 w-4" /> ไปยังแดชบอร์ด
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/profile">
                      <User className="mr-2 h-4 w-4" /> แก้ไขโปรไฟล์
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" /> ออกจากระบบ
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              {/* ปุ่มเข้าสู่ระบบ */}
              <Button
                asChild
                size="sm"
                className="text-white bg-blue-600 hover:bg-blue-700 transition rounded-full px-4"
              >
                <Link href="/login">เข้าสู่ระบบ</Link>
              </Button>

              {/* ปุ่มสมัครสมาชิก */}
              <Button
                asChild
                size="sm"
                variant="outline"
                className="bg-white text-black hover:bg-gray-200 transition rounded-full px-4"
              >
                <Link href="/register">สมัครสมาชิก</Link>
              </Button>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}
