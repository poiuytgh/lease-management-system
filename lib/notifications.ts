import { createClient } from "@/lib/supabase/server"
import { prisma } from "@/lib/prisma"

export type NotificationType = "bill:new" | "bill:status" | "contract:expiring" | "issue:update" | "role:changed"

export async function createNotification(userId: string, type: NotificationType, title: string, message: string) {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        read: false,
      },
    })

    // Send real-time notification via Supabase
    const supabase = createClient()
    await supabase.channel("notifications").send({
      type: "broadcast",
      event: "new_notification",
      payload: {
        userId,
        notification: {
          id: notification.id,
          type,
          title,
          message,
          createdAt: notification.createdAt,
        },
      },
    })

    return notification
  } catch (error) {
    console.error("Error creating notification:", error)
    throw error
  }
}

export async function markNotificationAsRead(notificationId: string, userId: string) {
  return await prisma.notification.update({
    where: {
      id: notificationId,
      userId, // Ensure user can only mark their own notifications
    },
    data: {
      read: true,
    },
  })
}

export async function getUnreadNotificationsCount(userId: string) {
  return await prisma.notification.count({
    where: {
      userId,
      read: false,
    },
  })
}

export async function getUserNotifications(userId: string, limit = 20) {
  return await prisma.notification.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: limit,
  })
}

// Notification templates in Thai
export const notificationTemplates = {
  "bill:new": (contractNo: string, amount: number) => ({
    title: "บิลใหม่",
    message: `มีบิลใหม่สำหรับสัญญา ${contractNo} จำนวน ฿${amount.toLocaleString("th-TH")}`,
  }),
  "bill:status": (contractNo: string, status: string) => ({
    title: "สถานะบิลเปลี่ยนแปลง",
    message: `สถานะบิลสัญญา ${contractNo} เปลี่ยนเป็น ${status}`,
  }),
  "contract:expiring": (contractNo: string, daysLeft: number) => ({
    title: "สัญญาใกล้หมดอายุ",
    message: `สัญญา ${contractNo} จะหมดอายุในอีก ${daysLeft} วัน`,
  }),
  "issue:update": (issueTitle: string, status: string) => ({
    title: "อัปเดตปัญหา",
    message: `ปัญหา "${issueTitle}" เปลี่ยนสถานะเป็น ${status}`,
  }),
  "role:changed": (newRole: string) => ({
    title: "บทบาทเปลี่ยนแปลง",
    message: `บทบาทของคุณเปลี่ยนเป็น ${newRole}`,
  }),
}
