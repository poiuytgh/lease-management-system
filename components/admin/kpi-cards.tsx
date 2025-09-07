import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/dayjs"
import { Building, FileText, AlertTriangle, TrendingUp } from "lucide-react"

interface KPICardsProps {
  data: {
    totalAreas: number
    occupiedAreas: number
    vacantAreas: number
    totalContracts: number
    activeContracts: number
    expiringContracts: number
    overdueContracts: number
    monthlyRevenue: number
  }
}

export function KPICards({ data }: KPICardsProps) {
  const occupancyRate = data.totalAreas > 0 ? (data.occupiedAreas / data.totalAreas) * 100 : 0

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">พื้นที่ทั้งหมด</CardTitle>
          <Building className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{data.totalAreas}</div>
          <p className="text-xs text-muted-foreground">
            ใช้งาน {data.occupiedAreas} | ว่าง {data.vacantAreas}
          </p>
          <div className="mt-2">
            <div className="text-xs text-muted-foreground">อัตราการเช่า {occupancyRate.toFixed(1)}%</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">สัญญาเช่า</CardTitle>
          <FileText className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{data.activeContracts}</div>
          <p className="text-xs text-muted-foreground">จากทั้งหมด {data.totalContracts} สัญญา</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">รายได้ประจำเดือน</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(data.monthlyRevenue)}</div>
          <p className="text-xs text-muted-foreground">เดือนปัจจุบัน</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">แจ้งเตือน</CardTitle>
          <AlertTriangle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span>ใกล้หมดอายุ:</span>
              <span className="font-medium text-yellow-600">{data.expiringContracts}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>ค้างชำระ:</span>
              <span className="font-medium text-red-600">{data.overdueContracts}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
