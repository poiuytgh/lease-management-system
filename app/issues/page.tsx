import { requireAuth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { IssueCard } from "@/components/issues/issue-card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"

export default async function IssuesPage() {
  const user = await requireAuth()

  const issues = await prisma.issue.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  })

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <DashboardHeader user={user} />

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">แจ้งปัญหา</h1>
          <Button asChild>
            <Link href="/issues/new">
              <Plus className="mr-2 h-4 w-4" />
              แจ้งปัญหาใหม่
            </Link>
          </Button>
        </div>

        <div className="grid gap-4">
          {issues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
          {issues.length === 0 && <div className="text-center py-12 text-muted-foreground">ยังไม่มีการแจ้งปัญหา</div>}
        </div>
      </main>
    </div>
  )
}
