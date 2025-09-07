import { requireAuth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { PaymentForm } from "@/components/bills/payment-form"
import { notFound } from "next/navigation"

interface PaymentPageProps {
  params: {
    id: string
  }
}

export default async function PaymentPage({ params }: PaymentPageProps) {
  const user = await requireAuth()

  const bill = await prisma.bill.findFirst({
    where: {
      id: params.id,
      contract: {
        tenantId: user.id,
      },
      status: "UNPAID",
    },
    include: {
      contract: {
        include: {
          area: true,
        },
      },
    },
  })

  if (!bill) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <DashboardHeader user={user} />

      <main className="container mx-auto px-4 py-8">
        <PaymentForm bill={bill} />
      </main>
    </div>
  )
}
