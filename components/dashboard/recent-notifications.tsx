import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDateTime } from "@/lib/dayjs"
import type { Notification } from "@prisma/client"

interface RecentNotificationsProps {
  notifications: Notification[]
}

export function RecentNotifications({ notifications }: RecentNotificationsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>กิจกรรมล่าสุด</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {notifications.length === 0 ? (
          <div className="text-muted-foreground text-sm">ยังไม่มีกิจกรรม</div>
        ) : (
          notifications.map((n) => (
            <div key={n.id} className="space-y-0.5">
              <div className="font-medium text-sm">{n.title}</div>
              <div className="text-sm text-muted-foreground">{n.message}</div>
              <div className="text-xs text-muted-foreground">{formatDateTime(n.createdAt)}</div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}

