import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { AdminHeader } from "@/components/admin/admin-header"
import { AreasTable } from "@/components/admin/areas-table"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"

export default async function AdminAreasPage() {
  const user = await requireAdmin()

  const areas = await prisma.area.findMany({
    include: {
      contracts: {
        where: { status: "ACTIVE" },
        include: { tenant: true },
      },
    },
    orderBy: { name: "asc" },
  })

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <AdminHeader user={user} />

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">จัดการพื้นที่</h1>
            <p className="text-muted-foreground">จำนวนพื้นที่ทั้งหมด {areas.length} รายการ</p>
          </div>
          <Button asChild>
            <Link href="/admin/areas/new">
              <Plus className="mr-2 h-4 w-4" />
              เพิ่มพื้นที่ใหม่
            </Link>
          </Button>
        </div>

        <AreasTable areas={areas} />
      </main>
    </div>
  )
}
