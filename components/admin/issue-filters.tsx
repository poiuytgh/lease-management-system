"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, X } from "lucide-react"

interface IssueFiltersProps {
  onFilterChange: (filters: IssueFilterState) => void
  onReset: () => void
}

export interface IssueFilterState {
  search: string
  status: string
  category: string
}

export function IssueFilters({ onFilterChange, onReset }: IssueFiltersProps) {
  const [filters, setFilters] = useState<IssueFilterState>({
    search: "",
    status: "all", // Updated default value
    category: "all", // Updated default value
  })

  const handleFilterChange = (key: keyof IssueFilterState, value: string) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  const handleReset = () => {
    const resetFilters = { search: "", status: "all", category: "all" } // Updated default value
    setFilters(resetFilters)
    onReset()
  }

  return (
    <div className="flex flex-col sm:flex-row gap-4 p-4 bg-muted/50 rounded-lg">
      <div className="flex-1">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="ค้นหาหัวข้อปัญหา, ชื่อผู้แจ้ง..."
            value={filters.search}
            onChange={(e) => handleFilterChange("search", e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <Select value={filters.status} onValueChange={(value) => handleFilterChange("status", value)}>
        <SelectTrigger className="w-full sm:w-48">
          <SelectValue placeholder="สถานะ" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">ทั้งหมด</SelectItem>
          <SelectItem value="PENDING">รอดำเนินการ</SelectItem>
          <SelectItem value="IN_PROGRESS">กำลังดำเนินการ</SelectItem>
          <SelectItem value="RESOLVED">แก้ไขแล้ว</SelectItem>
          <SelectItem value="REJECTED">ปฏิเสธ</SelectItem>
        </SelectContent>
      </Select>

      <Select value={filters.category} onValueChange={(value) => handleFilterChange("category", value)}>
        <SelectTrigger className="w-full sm:w-48">
          <SelectValue placeholder="หมวดหมู่" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">ทั้งหมด</SelectItem>
          <SelectItem value="login">การเข้าสู่ระบบ</SelectItem>
          <SelectItem value="contract">สัญญาเช่า</SelectItem>
          <SelectItem value="payment">การชำระเงิน</SelectItem>
          <SelectItem value="maintenance">การบำรุงรักษา</SelectItem>
          <SelectItem value="other">อื่นๆ</SelectItem>
        </SelectContent>
      </Select>

      <Button variant="outline" onClick={handleReset} className="w-full sm:w-auto bg-transparent">
        <X className="h-4 w-4 mr-2" />
        ล้างตัวกรอง
      </Button>
    </div>
  )
}
