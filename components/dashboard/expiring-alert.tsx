import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertTriangle } from "lucide-react"
import { formatDate, dayjs } from "@/lib/dayjs"
import type { Contract, Area } from "@prisma/client"

interface ExpiringAlertProps {
  contracts: (Contract & { area: Area })[]
}

export function ExpiringAlert({ contracts }: ExpiringAlertProps) {
  return (
    <Alert className="mb-6 border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
      <AlertTriangle className="h-4 w-4 text-yellow-600" />
      <AlertTitle className="text-yellow-800 dark:text-yellow-200">แจ้งเตือน: สัญญาใกล้หมดอายุ</AlertTitle>
      <AlertDescription className="text-yellow-700 dark:text-yellow-300">
        <div className="mt-2 space-y-1">
          {contracts.map((contract) => {
            const daysLeft = dayjs(contract.endDate).diff(dayjs(), "day")
            return (
              <div key={contract.id}>
                สัญญา {contract.contractNo} ({contract.area.name}) จะหมดอายุในอีก {daysLeft} วัน (วันที่{" "}
                {formatDate(contract.endDate)})
              </div>
            )
          })}
        </div>
      </AlertDescription>
    </Alert>
  )
}
