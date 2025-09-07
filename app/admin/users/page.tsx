import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { AdminHeader } from "@/components/admin/admin-header"
import { UsersTable } from "@/components/admin/users-table"
import { UserFilters } from "@/components/admin/user-filters"

interface AdminUsersPageProps {
  searchParams: {
    role?: string
    search?: string
    page?: string
  }
}

export default async function AdminUsersPage({ searchParams }: AdminUsersPageProps) {
  const user = await requireAdmin()
  const page = Number.parseInt(searchParams.page || "1")
  const limit = 10
  const skip = (page - 1) * limit

  const where = {
    ...(searchParams.role && { role: searchParams.role as any }),
    ...(searchParams.search && {
      OR: [
        { username: { contains: searchParams.search, mode: "insensitive" as const } },
        { email: { contains: searchParams.search, mode: "insensitive" as const } },
      ],
    }),
  }

  const [users, totalCount] = await Promise.all([
    prisma.user.findMany({
      where,
      include: {
        contracts: {
          where: { status: "ACTIVE" },
        },
        _count: {
          select: {
            contracts: true,
            issues: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ])

  const totalPages = Math.ceil(totalCount / limit)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <AdminHeader user={user} />

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">จัดการผู้ใช้</h1>
            <p className="text-muted-foreground">จำนวนผู้ใช้ทั้งหมด {totalCount} คน</p>
          </div>
        </div>

        <div className="space-y-6">
          <UserFilters />
          <UsersTable users={users} currentPage={page} totalPages={totalPages} currentUser={user} />
        </div>
      </main>
    </div>
  )
}
