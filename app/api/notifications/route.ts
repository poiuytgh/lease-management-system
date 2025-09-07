import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getUserNotifications, getUnreadNotificationsCount } from "@/lib/notifications"

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "กรุณาเข้าสู่ระบบก่อน" }, { status: 401 })
    }

    const [notifications, unreadCount] = await Promise.all([
      getUserNotifications(user.id),
      getUnreadNotificationsCount(user.id),
    ])

    return NextResponse.json({
      notifications,
      unreadCount,
    })
  } catch (error) {
    console.error("Error fetching notifications:", error)
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการดึงข้อมูลการแจ้งเตือน" }, { status: 500 })
  }
}
