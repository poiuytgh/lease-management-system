import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { AdminHeader } from "@/components/admin/admin-header"
import { KPICards } from "@/components/admin/kpi-cards"
import { AdminCharts } from "@/components/admin/admin-charts"
import { ExpiringContractsHeatmap } from "@/components/admin/expiring-contracts-heatmap"
import { dayjs } from "@/lib/dayjs"

export default async function AdminDashboardPage() {
  const user = await requireAdmin()

  // Get KPI data
  const [totalAreas, occupiedAreas, totalContracts, activeContracts, expiringContracts, overdueContracts] =
    await Promise.all([
      prisma.area.count(),
      prisma.area.count({ where: { status: "OCCUPIED" } }),
      prisma.contract.count(),
      prisma.contract.count({ where: { status: "ACTIVE" } }),
      prisma.contract.count({
        where: {
          status: "ACTIVE",
          endDate: {
            lte: dayjs().add(90, "day").toDate(),
            gte: dayjs().toDate(),
          },
        },
      }),
      prisma.bill.count({
        where: {
          status: "UNPAID",
          billingDate: {
            lt: dayjs().subtract(30, "day").toDate(),
          },
        },
      }),
    ])

  // Get monthly revenue
  const monthlyRevenue = await prisma.bill.aggregate({
    where: {
      status: "PAID",
      paymentDate: {
        gte: dayjs().startOf("month").toDate(),
        lte: dayjs().endOf("month").toDate(),
      },
    },
    _sum: {
      total: true,
    },
  })

  const kpiData = {
    totalAreas,
    occupiedAreas,
    vacantAreas: totalAreas - occupiedAreas,
    totalContracts,
    activeContracts,
    expiringContracts,
    overdueContracts,
    monthlyRevenue: monthlyRevenue._sum.total || 0,
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <AdminHeader user={user} />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">แดชบอร์ดผู้ดูแลระบบ</h1>
          <p className="text-muted-foreground">ภาพรวมระบบจัดการสัญญาเช่า</p>
        </div>

        <div className="space-y-8">
          <KPICards data={kpiData} />
          <div className="grid lg:grid-cols-2 gap-8">
            <AdminCharts />
            <ExpiringContractsHeatmap />
          </div>
        </div>
      </main>
    </div>
  )
}
