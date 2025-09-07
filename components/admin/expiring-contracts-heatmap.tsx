"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { dayjs } from "@/lib/dayjs"

// Mock data for demonstration
const generateHeatmapData = () => {
  const data = []
  const today = dayjs()

  for (let i = 0; i < 365; i++) {
    const date = today.add(i, "day")
    const expiringCount = Math.floor(Math.random() * 5) // Random 0-4 contracts expiring
    data.push({
      date: date.format("YYYY-MM-DD"),
      count: expiringCount,
      day: date.day(),
      week: Math.floor(i / 7),
    })
  }

  return data
}

export function ExpiringContractsHeatmap() {
  const heatmapData = generateHeatmapData()

  const getIntensity = (count: number) => {
    if (count === 0) return "bg-gray-100 dark:bg-gray-800"
    if (count === 1) return "bg-green-200 dark:bg-green-900"
    if (count === 2) return "bg-yellow-300 dark:bg-yellow-800"
    if (count === 3) return "bg-orange-400 dark:bg-orange-700"
    return "bg-red-500 dark:bg-red-600"
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>ปฏิทินสัญญาหมดอายุ</CardTitle>
        <p className="text-sm text-muted-foreground">แสดงจำนวนสัญญาที่หมดอายุในแต่ละวัน (365 วันข้างหน้า)</p>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="grid grid-cols-53 gap-1">
            {Array.from({ length: 53 }, (_, weekIndex) => (
              <div key={weekIndex} className="grid grid-rows-7 gap-1">
                {Array.from({ length: 7 }, (_, dayIndex) => {
                  const dataIndex = weekIndex * 7 + dayIndex
                  const dayData = heatmapData[dataIndex]

                  if (!dayData) return <div key={dayIndex} className="w-3 h-3" />

                  return (
                    <div
                      key={dayIndex}
                      className={`w-3 h-3 rounded-sm ${getIntensity(dayData.count)}`}
                      title={`${dayData.date}: ${dayData.count} สัญญาหมดอายุ`}
                    />
                  )
                })}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>น้อย</span>
            <div className="flex gap-1">
              <div className="w-3 h-3 bg-gray-100 dark:bg-gray-800 rounded-sm" />
              <div className="w-3 h-3 bg-green-200 dark:bg-green-900 rounded-sm" />
              <div className="w-3 h-3 bg-yellow-300 dark:bg-yellow-800 rounded-sm" />
              <div className="w-3 h-3 bg-orange-400 dark:bg-orange-700 rounded-sm" />
              <div className="w-3 h-3 bg-red-500 dark:bg-red-600 rounded-sm" />
            </div>
            <span>มาก</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
