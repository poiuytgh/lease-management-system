"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Search, X } from "lucide-react"
import { useState } from "react"

export function UserFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [search, setSearch] = useState(searchParams.get("search") || "")

  const handleSearch = () => {
    const params = new URLSearchParams(searchParams.toString())
    if (search) {
      params.set("search", search)
    } else {
      params.delete("search")
    }
    params.delete("page")
    router.push(`/admin/users?${params.toString()}`)
  }

  const handleRoleChange = (role: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (role === "all") {
      params.delete("role")
    } else {
      params.set("role", role)
    }
    params.delete("page")
    router.push(`/admin/users?${params.toString()}`)
  }

  const clearFilters = () => {
    setSearch("")
    router.push("/admin/users")
  }

  return (
    <div className="flex gap-4 items-center">
      <div className="flex gap-2 flex-1 max-w-md">
        <Input
          placeholder="ค้นหาผู้ใช้..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <Button onClick={handleSearch} size="icon">
          <Search className="h-4 w-4" />
        </Button>
      </div>

      <Select onValueChange={handleRoleChange} defaultValue={searchParams.get("role") || "all"}>
        <SelectTrigger className="w-48">
          <SelectValue placeholder="เลือกบทบาท" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">ทั้งหมด</SelectItem>
          <SelectItem value="ADMIN">ผู้ดูแลระบบ</SelectItem>
          <SelectItem value="STAFF">เจ้าหน้าที่</SelectItem>
          <SelectItem value="READONLY">อ่านอย่างเดียว</SelectItem>
          <SelectItem value="USER">ผู้ใช้ทั่วไป</SelectItem>
        </SelectContent>
      </Select>

      <Button variant="outline" onClick={clearFilters}>
        <X className="mr-2 h-4 w-4" />
        ล้างตัวกรอง
      </Button>
    </div>
  )
}
