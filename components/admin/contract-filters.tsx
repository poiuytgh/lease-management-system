"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Search, X } from "lucide-react"
import { useState } from "react"

export function ContractFilters() {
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
    params.delete("page") // Reset to first page
    router.push(`/admin/contracts?${params.toString()}`)
  }

  const handleStatusChange = (status: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (status === "all") {
      params.delete("status")
    } else {
      params.set("status", status)
    }
    params.delete("page") // Reset to first page
    router.push(`/admin/contracts?${params.toString()}`)
  }

  const clearFilters = () => {
    setSearch("")
    router.push("/admin/contracts")
  }

  return (
    <div className="flex gap-4 items-center">
      <div className="flex gap-2 flex-1 max-w-md">
        <Input
          placeholder="ค้นหาสัญญา, ผู้เช่า, หรือพื้นที่..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <Button onClick={handleSearch} size="icon">
          <Search className="h-4 w-4" />
        </Button>
      </div>

      <Select onValueChange={handleStatusChange} defaultValue={searchParams.get("status") || "all"}>
        <SelectTrigger className="w-48">
          <SelectValue placeholder="เลือกสถานะ" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">ทั้งหมด</SelectItem>
          <SelectItem value="ACTIVE">ใช้งานอยู่</SelectItem>
          <SelectItem value="EXPIRING">ใกล้หมดอายุ</SelectItem>
          <SelectItem value="EXPIRED">หมดอายุแล้ว</SelectItem>
          <SelectItem value="TERMINATED">ยกเลิกแล้ว</SelectItem>
          <SelectItem value="DRAFT">ร่าง</SelectItem>
        </SelectContent>
      </Select>

      <Button variant="outline" onClick={clearFilters}>
        <X className="mr-2 h-4 w-4" />
        ล้างตัวกรอง
      </Button>
    </div>
  )
}
