import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { AdminHeader } from "@/components/admin/admin-header"
import { AdminBillsTable } from "@/components/admin/admin-bills-table"
import { BillFilters } from "@/components/admin/bill-filters"

interface AdminBillsPageProps {
  searchParams: {
    status?: string
    search?: string
    page?: string
  }
}

export default async function AdminBillsPage({ searchParams }: AdminBillsPageProps) {
  const user = await requireAdmin()
  const page = Number.parseInt(searchParams.page || "1")
  const limit = 10
  const skip = (page - 1) * limit

  const where = {
    ...(searchParams.status && { status: searchParams.status as any }),
    ...(searchParams.search && {
      OR: [
        { contract: { contractNo: { contains: searchParams.search, mode: "insensitive" as const } } },
        { contract: { tenant: { username: { contains: searchParams.search, mode: "insensitive" as const } } } },
      ],
    }),
  }

  const [bills, totalCount] = await Promise.all([
    prisma.bill.findMany({
      where,
      include: {
        contract: {
          include: {
            tenant: true,
            area: true,
          },
        },
      },
      orderBy: { billingDate: "desc" },
      skip,
      take: limit,
    }),
    prisma.bill.count({ where }),
  ])

  const totalPages = Math.ceil(totalCount / limit)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <AdminHeader user={user} />

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">จัดการใบแจ้งหนี้</h1>
            <p className="text-muted-foreground">จำนวนใบแจ้งหนี้ทั้งหมด {totalCount} รายการ</p>
          </div>
        </div>

        <div className="space-y-6">
          <BillFilters />
          <AdminBillsTable bills={bills} currentPage={page} totalPages={totalPages} />
        </div>
      </main>
    </div>
  )
}
