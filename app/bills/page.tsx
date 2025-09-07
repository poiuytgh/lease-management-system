import { requireAuth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { BillCard } from "@/components/bills/bill-card"
import { BillFilters } from "@/components/bills/bill-filters"

interface BillsPageProps {
  searchParams: {
    contract?: string
    status?: string
  }
}

export default async function BillsPage({ searchParams }: BillsPageProps) {
  const user = await requireAuth()

  const bills = await prisma.bill.findMany({
    where: {
      contract: {
        tenantId: user.id,
        ...(searchParams.contract && { id: searchParams.contract }),
      },
      ...(searchParams.status && { status: searchParams.status as any }),
    },
    include: {
      contract: {
        include: {
          area: true,
        },
      },
    },
    orderBy: { billingDate: "desc" },
  })

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <DashboardHeader user={user} />

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">ใบแจ้งหนี้</h1>
        </div>

        <BillFilters />

        <div className="grid gap-4 mt-6">
          {bills.map((bill) => (
            <BillCard key={bill.id} bill={bill} />
          ))}
          {bills.length === 0 && <div className="text-center py-12 text-muted-foreground">ไม่พบใบแจ้งหนี้</div>}
        </div>
      </main>
    </div>
  )
}
