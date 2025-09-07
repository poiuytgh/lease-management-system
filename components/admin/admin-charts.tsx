"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"

// Mock data - in a real app, this would come from props or API
const revenueData = [
  { month: "ม.ค.", revenue: 150000, contracts: 12 },
  { month: "ก.พ.", revenue: 165000, contracts: 13 },
  { month: "มี.ค.", revenue: 180000, contracts: 15 },
  { month: "เม.ย.", revenue: 175000, contracts: 14 },
  { month: "พ.ค.", revenue: 190000, contracts: 16 },
  { month: "มิ.ย.", revenue: 200000, contracts: 17 },
]

const statusData = [
  { name: "ใช้งานอยู่", value: 45, color: "#10b981" },
  { name: "ว่าง", value: 15, color: "#6b7280" },
  { name: "ซ่อมแซม", value: 5, color: "#f59e0b" },
]

export function AdminCharts() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>รายได้รายเดือน</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => `฿${(value / 1000).toFixed(0)}K`} />
              <Tooltip formatter={(value: number) => [`฿${value.toLocaleString()}`, "รายได้"]} />
              <Bar dataKey="revenue" fill="hsl(var(--primary))" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>สถานะพื้นที่</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
