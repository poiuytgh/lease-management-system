"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Shield } from "lucide-react"

export default function RoleSelectPage() {
  const [selectedRole, setSelectedRole] = useState<"tenant" | "admin" | null>(null)
  const router = useRouter()

  const handleRoleSelect = (role: "tenant" | "admin") => {
    setSelectedRole(role)
    // In a real app, you might want to update the user's role in the database
    // For now, we'll just redirect based on the selection
    if (role === "admin") {
      router.push("/admin/dashboard")
    } else {
      router.push("/dashboard")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">เลือกประเภทผู้ใช้</CardTitle>
          <CardDescription>กรุณาเลือกประเภทการใช้งานของคุณ</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <Button
              variant="outline"
              className="h-32 flex flex-col gap-4 hover:bg-primary/5 bg-transparent"
              onClick={() => handleRoleSelect("tenant")}
            >
              <Users className="h-8 w-8" />
              <div className="text-center">
                <div className="font-semibold">ผู้เช่า</div>
                <div className="text-sm text-muted-foreground">จัดการสัญญาเช่าและชำระค่าเช่า</div>
              </div>
            </Button>

            <Button
              variant="outline"
              className="h-32 flex flex-col gap-4 hover:bg-primary/5 bg-transparent"
              onClick={() => handleRoleSelect("admin")}
            >
              <Shield className="h-8 w-8" />
              <div className="text-center">
                <div className="font-semibold">ผู้ดูแลระบบ</div>
                <div className="text-sm text-muted-foreground">จัดการระบบและผู้ใช้งาน</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
