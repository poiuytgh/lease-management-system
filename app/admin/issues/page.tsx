import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { AdminHeader } from "@/components/admin/admin-header"
import { AdminIssuesTable } from "@/components/admin/admin-issues-table"
import { IssueFilters } from "@/components/admin/issue-filters"

interface AdminIssuesPageProps {
  searchParams: {
    status?: string
    category?: string
    search?: string
    page?: string
  }
}

export default async function AdminIssuesPage({ searchParams }: AdminIssuesPageProps) {
  const user = await requireAdmin()
  const page = Number.parseInt(searchParams.page || "1")
  const limit = 10
  const skip = (page - 1) * limit

  const where = {
    ...(searchParams.status && { status: searchParams.status as any }),
    ...(searchParams.category && { category: searchParams.category }),
    ...(searchParams.search && {
      OR: [
        { title: { contains: searchParams.search, mode: "insensitive" as const } },
        { user: { username: { contains: searchParams.search, mode: "insensitive" as const } } },
      ],
    }),
  }

  const [issues, totalCount] = await Promise.all([
    prisma.issue.findMany({
      where,
      include: {
        user: true,
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.issue.count({ where }),
  ])

  const totalPages = Math.ceil(totalCount / limit)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <AdminHeader user={user} />

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">จัดการปัญหา</h1>
            <p className="text-muted-foreground">จำนวนปัญหาทั้งหมด {totalCount} รายการ</p>
          </div>
        </div>

        <div className="space-y-6">
          <IssueFilters />
          <AdminIssuesTable issues={issues} currentPage={page} totalPages={totalPages} />
        </div>
      </main>
    </div>
  )
}
