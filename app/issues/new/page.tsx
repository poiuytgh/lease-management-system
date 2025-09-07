import { requireAuth } from "@/lib/auth"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { NewIssueForm } from "@/components/issues/new-issue-form"

export default async function NewIssuePage() {
  const user = await requireAuth()

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <DashboardHeader user={user} />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold mb-6">แจ้งปัญหาใหม่</h1>
          <NewIssueForm />
        </div>
      </main>
    </div>
  )
}
