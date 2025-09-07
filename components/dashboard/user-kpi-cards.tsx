import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface UserKPICardsProps {
  data: {
    totalContracts: number
    activeContracts: number
    expiringContracts: number
    unpaidCount: number
    unpaidTotal: number
    nextDueLabel: string
  }
}

export function UserKPICards({ data }: UserKPICardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
      {/* Active Contracts - Green Theme */}
      <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 p-6 text-white shadow-lg hover:shadow-2xl transform transition-all duration-300 hover:scale-105 cursor-pointer">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-white/10 blur-2xl"></div>
        <div className="relative">
          <div className="flex items-center justify-between mb-2">
            <svg className="h-8 w-8 text-white/80" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-xs font-medium text-white/80 bg-white/20 rounded-full px-2 py-1">
              ทั้งหมด {data.totalContracts}
            </span>
          </div>
          <div className="mt-4">
            <div className="text-4xl font-bold tracking-tight">{data.activeContracts}</div>
            <p className="mt-1 text-sm font-medium text-white/90">สัญญาที่ใช้งาน</p>
            <p className="mt-2 text-xs text-white/70">กำลังใช้งานในขณะนี้</p>
          </div>
        </div>
      </div>

      {/* Unpaid Bills - Red Theme */}
      <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 p-6 text-white shadow-lg hover:shadow-2xl transform transition-all duration-300 hover:scale-105 cursor-pointer">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-white/10 blur-2xl"></div>
        <div className="relative">
          <div className="flex items-center justify-between mb-2">
            <svg className="h-8 w-8 text-white/80" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-xs font-medium text-white/80 bg-white/20 rounded-full px-2 py-1">
              {data.unpaidCount} ใบ
            </span>
          </div>
          <div className="mt-4">
            <div className="text-4xl font-bold tracking-tight">{data.unpaidCount}</div>
            <p className="mt-1 text-sm font-medium text-white/90">บิลค้างชำระ</p>
            <p className="mt-2 text-xs text-white/70">รวม {data.unpaidTotal.toLocaleString()} บาท</p>
          </div>
        </div>
      </div>

      {/* Expiring Contracts - Orange Theme */}
      <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 p-6 text-white shadow-lg hover:shadow-2xl transform transition-all duration-300 hover:scale-105 cursor-pointer">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-white/10 blur-2xl"></div>
        <div className="relative">
          <div className="flex items-center justify-between mb-2">
            <svg className="h-8 w-8 text-white/80" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <span className="text-xs font-medium text-white/80 bg-white/20 rounded-full px-2 py-1">
              ภายใน 90 วัน
            </span>
          </div>
          <div className="mt-4">
            <div className="text-4xl font-bold tracking-tight">{data.expiringContracts}</div>
            <p className="mt-1 text-sm font-medium text-white/90">สัญญาใกล้หมดอายุ</p>
            <p className="mt-2 text-xs text-white/70">ควรวางแผนต่ออายุ</p>
          </div>
        </div>
      </div>

      {/* Next Due Bill - Blue Theme */}
      <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 p-6 text-white shadow-lg hover:shadow-2xl transform transition-all duration-300 hover:scale-105 cursor-pointer">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-white/10 blur-2xl"></div>
        <div className="relative">
          <div className="flex items-center justify-between mb-2">
            <svg className="h-8 w-8 text-white/80" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
            </svg>
            <span className="text-xs font-medium text-white/80 bg-white/20 rounded-full px-2 py-1">
              รอบบิล
            </span>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold tracking-tight">{data.nextDueLabel || "-"}</div>
            <p className="mt-1 text-sm font-medium text-white/90">รอบบิลถัดไป</p>
            <p className="mt-2 text-xs text-white/70">บิลที่ใกล้ถึงกำหนด</p>
          </div>
        </div>
      </div>
    </div>
  )
}