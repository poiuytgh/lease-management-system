import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { AdminHeader } from "@/components/admin/admin-header"
import { ContractsTable } from "@/components/admin/contracts-table"
import { ContractFilters } from "@/components/admin/contract-filters"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"

interface ContractsPageProps {
  searchParams: {
    status?: string
    search?: string
    page?: string
  }
}

export default async function AdminContractsPage({ searchParams }: ContractsPageProps) {
  const user = await requireAdmin()
  const page = Number.parseInt(searchParams.page || "1")
  const limit = 10
  const skip = (page - 1) * limit

  const where = {
    ...(searchParams.status && { status: searchParams.status as any }),
    ...(searchParams.search && {
      OR: [
        { contractNo: { contains: searchParams.search, mode: "insensitive" as const } },
        { tenant: { username: { contains: searchParams.search, mode: "insensitive" as const } } },
        { area: { name: { contains: searchParams.search, mode: "insensitive" as const } } },
      ],
    }),
  }

  const [contracts, totalCount] = await Promise.all([
    prisma.contract.findMany({
      where,
      include: {
        tenant: true,
        area: true,
        _count: {
          select: {
            bills: {
              where: { status: "UNPAID" },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.contract.count({ where }),
  ])

  const totalPages = Math.ceil(totalCount / limit)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <AdminHeader user={user} />

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">จัดการสัญญาเช่า</h1>
            <p className="text-muted-foreground">จำนวนสัญญาทั้งหมด {totalCount} รายการ</p>
          </div>
          <Button asChild>
            <Link href="/admin/contracts/new">
              <Plus className="mr-2 h-4 w-4" />
              สร้างสัญญาใหม่
            </Link>
          </Button>
        </div>

        <div className="space-y-6">
          <ContractFilters />
          <ContractsTable contracts={contracts} currentPage={page} totalPages={totalPages} />
        </div>
      </main>
    </div>
  )
}
