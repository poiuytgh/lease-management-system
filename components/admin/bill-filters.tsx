"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, X } from "lucide-react"

interface BillFiltersProps {
  onFilterChange: (filters: BillFilterState) => void
  onReset: () => void
}

export interface BillFilterState {
  search: string
  status: string
  dateRange: string
}

export function BillFilters({ onFilterChange, onReset }: BillFiltersProps) {
  const [filters, setFilters] = useState<BillFilterState>({
    search: "",
    status: "ALL", // Updated default value
    dateRange: "ALL", // Updated default value
  })

  const handleFilterChange = (key: keyof BillFilterState, value: string) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  const handleReset = () => {
    const resetFilters = { search: "", status: "ALL", dateRange: "ALL" } // Updated default value
    setFilters(resetFilters)
    onReset()
  }

  return (
    <div className="flex flex-col sm:flex-row gap-4 p-4 bg-muted/50 rounded-lg">
      <div className="flex-1">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="ค้นหาเลขที่สัญญา, ชื่อผู้เช่า..."
            value={filters.search}
            onChange={(e) => handleFilterChange("search", e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <Select value={filters.status} onValueChange={(value) => handleFilterChange("status", value)}>
        <SelectTrigger className="w-full sm:w-48">
          <SelectValue placeholder="สถานะการชำระ" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">ทั้งหมด</SelectItem>
          <SelectItem value="UNPAID">ยังไม่ชำระ</SelectItem>
          <SelectItem value="PENDING_REVIEW">รอตรวจสอบ</SelectItem>
          <SelectItem value="PAID">ชำระแล้ว</SelectItem>
        </SelectContent>
      </Select>

      <Select value={filters.dateRange} onValueChange={(value) => handleFilterChange("dateRange", value)}>
        <SelectTrigger className="w-full sm:w-48">
          <SelectValue placeholder="ช่วงเวลา" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">ทั้งหมด</SelectItem>
          <SelectItem value="this-month">เดือนนี้</SelectItem>
          <SelectItem value="last-month">เดือนที่แล้ว</SelectItem>
          <SelectItem value="this-quarter">ไตรมาสนี้</SelectItem>
          <SelectItem value="this-year">ปีนี้</SelectItem>
        </SelectContent>
      </Select>

      <Button variant="outline" onClick={handleReset} className="w-full sm:w-auto bg-transparent">
        <X className="h-4 w-4 mr-2" />
        ล้างตัวกรอง
      </Button>
    </div>
  )
}
