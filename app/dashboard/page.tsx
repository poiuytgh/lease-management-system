import { requireAuth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { ContractCard } from "@/components/dashboard/contract-card"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { PaymentChart } from "@/components/dashboard/payment-chart"
import { ExpiringAlert } from "@/components/dashboard/expiring-alert"
import { UserKPICards } from "@/components/dashboard/user-kpi-cards"
import { UnpaidBillsList } from "@/components/dashboard/unpaid-bills-list"
import { RecentNotifications } from "@/components/dashboard/recent-notifications"
import { dayjs } from "@/lib/dayjs"
import type { Contract, Area, Bill, Notification } from "@prisma/client"

type ContractWithRelations = Contract & {
  area: Area
  bills: Bill[]
}

export default async function DashboardPage() {
  const user = await requireAuth()

  const contracts: ContractWithRelations[] = await prisma.contract.findMany({
    where: { tenantId: user.id },
    include: {
      area: true,
      bills: { orderBy: { billingDate: "desc" }, take: 6 },
    },
    orderBy: { createdAt: "desc" },
  })

  const [unpaidCount, unpaidSum, unpaidBills, recentNotifications]: [
    number,
    { _sum: { total: number | null } },
    (Bill & { contract: Contract & { area: Area } })[],
    Notification[],
  ] = await Promise.all([
    prisma.bill.count({ where: { contract: { tenantId: user.id }, status: "UNPAID" } }),
    prisma.bill.aggregate({ where: { contract: { tenantId: user.id }, status: "UNPAID" }, _sum: { total: true } }),
    prisma.bill.findMany({
      where: { contract: { tenantId: user.id }, status: "UNPAID" },
      include: { contract: { include: { area: true } } },
      orderBy: { billingDate: "asc" },
      take: 3,
    }),
    prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 5 }),
  ])

  const expiringContracts = contracts.filter((contract: ContractWithRelations) => {
    const daysUntilExpiry = dayjs(contract.endDate).diff(dayjs(), "day")
    return daysUntilExpiry <= 90 && daysUntilExpiry > 0 && contract.status === "ACTIVE"
  })

  const nextDueLabel = unpaidBills[0] ? dayjs(unpaidBills[0].billingDate).format("MMM YYYY") : "-"

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Navbar */}
      <DashboardHeader user={user} />

      {/* Hero Section with Modern Gradient */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 dark:from-indigo-900 dark:via-purple-900 dark:to-pink-900">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        
        {/* Decorative Elements */}
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-white/10 blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-white/10 blur-3xl"></div>
        
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-16 sm:py-20 lg:py-24">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/20 backdrop-blur-sm px-4 py-1.5 text-sm text-white/90 mb-4">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                  </span>
                  ยินดีต้อนรับกลับ
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight">
                  สวัสดี, <span className="text-yellow-300">{user.username}</span>
                </h1>
                <p className="mt-4 text-lg sm:text-xl text-white/80 leading-relaxed">
                  จัดการสัญญาเช่า ติดตามค่าใช้จ่าย และรับการแจ้งเตือนสำคัญได้จากที่นี่
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <a
                    href="/bills"
                    className="group inline-flex items-center gap-2 rounded-xl bg-white text-indigo-600 px-6 py-3 text-sm font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    ดูบิลทั้งหมด
                    <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </a>
                  <a
                    href="/profile"
                    className="group inline-flex items-center gap-2 rounded-xl border-2 border-white/30 bg-white/10 backdrop-blur-sm text-white px-6 py-3 text-sm font-semibold hover:bg-white/20 hover:border-white/50 transform hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    แก้ไขโปรไฟล์
                  </a>
                </div>
              </div>
              
              {/* Stats Preview */}
              <div className="grid grid-cols-2 gap-4 lg:gap-6">
                <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 p-6 text-center">
                  <div className="text-3xl lg:text-4xl font-bold text-white">{contracts.filter(c => c.status === "ACTIVE").length}</div>
                  <div className="mt-1 text-sm text-white/70">สัญญาที่ใช้งาน</div>
                </div>
                <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 p-6 text-center">
                  <div className="text-3xl lg:text-4xl font-bold text-white">{unpaidCount}</div>
                  <div className="mt-1 text-sm text-white/70">บิลค้างชำระ</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Alerts Section */}
        {expiringContracts.length > 0 && (
          <div className="mb-8 animate-fade-in">
            <ExpiringAlert contracts={expiringContracts} />
          </div>
        )}

        {/* KPI Cards Section */}
        <div className="mb-10">
          <UserKPICards
            data={{
              totalContracts: contracts.length,
              activeContracts: contracts.filter((c) => c.status === "ACTIVE").length,
              expiringContracts: expiringContracts.length,
              unpaidCount,
              unpaidTotal: unpaidSum._sum.total ?? 0,
              nextDueLabel,
            }}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8 lg:gap-10">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Contracts Section */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="h-1 w-12 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"></div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    สัญญาเช่าของฉัน
                  </h2>
                </div>
                <span className="inline-flex items-center rounded-full bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1 text-sm font-medium text-indigo-700 dark:text-indigo-300">
                  {contracts.length} สัญญา
                </span>
              </div>
              
              <div className="grid gap-4">
                {contracts.map((contract: ContractWithRelations) => (
                  <div key={contract.id} className="transform transition-all duration-200 hover:scale-[1.02]">
                    <ContractCard contract={contract} />
                  </div>
                ))}
                {contracts.length === 0 && (
                  <div className="rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-12">
                    <div className="text-center">
                      <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">ยังไม่มีสัญญาเช่า</h3>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">เริ่มต้นด้วยการติดต่อผู้ให้เช่าของคุณ</p>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Payment Chart Section */}
            {contracts.length > 0 && (
              <section className="rounded-2xl bg-gradient-to-br from-white to-indigo-50/50 dark:from-gray-900 dark:to-indigo-950/30 border border-gray-200 dark:border-gray-800 shadow-xl overflow-hidden">
                <div className="p-6 lg:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="h-1 w-12 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"></div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      การชำระเงินย้อนหลัง
                    </h2>
                  </div>
                  <PaymentChart contracts={contracts} />
                </div>
              </section>
            )}
          </div>

          {/* Right Column - Sidebar Widgets */}
          <div className="space-y-6">
            <div className="sticky top-4 space-y-6">
              <UnpaidBillsList bills={unpaidBills} />
              <RecentNotifications notifications={recentNotifications} />
              <QuickActions />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}