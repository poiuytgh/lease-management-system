"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { formatCurrency, dayjs } from "@/lib/dayjs"
import type { Contract, Area, Bill } from "@prisma/client"

interface PaymentChartProps {
  contracts: (Contract & { area: Area; bills: Bill[] })[]
}

export function PaymentChart({ contracts }: PaymentChartProps) {
  // Prepare chart data from the last 6 months of bills
  const chartData = []
  const allBills = contracts.flatMap((contract) => contract.bills)

  for (let i = 5; i >= 0; i--) {
    const month = dayjs().subtract(i, "month")
    const monthBills = allBills.filter((bill) => dayjs(bill.billingDate).isSame(month, "month"))

    const totalAmount = monthBills.reduce((sum, bill) => sum + bill.total, 0)
    const paidAmount = monthBills.filter((bill) => bill.status === "PAID").reduce((sum, bill) => sum + bill.total, 0)

    chartData.push({
      month: month.format("MMM"),
      total: totalAmount,
      paid: paidAmount,
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>ประวัติการชำระเงิน (6 เดือนที่ผ่านมา)</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis tickFormatter={(value) => `฿${value.toLocaleString()}`} />
            <Tooltip
              formatter={(value: number) => [formatCurrency(value), ""]}
              labelFormatter={(label) => `เดือน ${label}`}
            />
            <Line type="monotone" dataKey="total" stroke="hsl(var(--primary))" strokeWidth={2} name="ยอดรวม" />
            <Line type="monotone" dataKey="paid" stroke="hsl(var(--chart-2))" strokeWidth={2} name="ชำระแล้ว" />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
