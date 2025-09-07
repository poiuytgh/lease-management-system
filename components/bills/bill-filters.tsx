"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function BillFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleStatusChange = (status: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (status === "all") {
      params.delete("status")
    } else {
      params.set("status", status)
    }
    router.push(`/bills?${params.toString()}`)
  }

  return (
    <div className="flex gap-4">
      <Select onValueChange={handleStatusChange} defaultValue={searchParams.get("status") || "all"}>
        <SelectTrigger className="w-48">
          <SelectValue placeholder="เลือกสถานะ" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">ทั้งหมด</SelectItem>
          <SelectItem value="UNPAID">ยังไม่ชำระ</SelectItem>
          <SelectItem value="PENDING_REVIEW">รอตรวจสอบ</SelectItem>
          <SelectItem value="PAID">ชำระแล้ว</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
