import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import Image from "next/image"
import { SiteHeader } from "@/components/site/site-header"
import { getCurrentUser } from "@/lib/auth"

export default async function HomePage() {
  const user = await getCurrentUser()
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader user={user} />

      {/* Hero Section */}
      <div className="relative w-full h-[80vh]">
        <Image src="/images/image 3.png" alt="Hero" fill className="object-cover brightness-75" priority />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-4">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 drop-shadow-lg">ระบบจัดการสัญญาเช่าพื้นที่</h2>
          <p className="text-lg md:text-xl mb-8 drop-shadow-md">จัดการสัญญาเช่า ชำระค่าเช่า และติดตามสถานะได้อย่างง่ายดาย</p>
          <div className="flex gap-6">
            {user ? (
              <Button asChild size="lg" className="bg-black/80 hover:bg-black text-white rounded-full px-8">
                <Link href="/dashboard">ไปยังแดชบอร์ด</Link>
              </Button>
            ) : (
              <>
                <Button asChild size="lg" className="bg-black/80 hover:bg-black text-white rounded-full px-8">
                  <Link href="/login">เข้าสู่ระบบ</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="bg-white/90 text-black hover:bg-gray-200 rounded-full px-8">
                  <Link href="/register">สมัครสมาชิก</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <main className="container mx-auto px-4 py-16 -mt-12 relative z-10 flex-1">
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <Card className="shadow-lg hover:shadow-xl transition rounded-2xl">
            <CardHeader>
              <CardTitle className="text-xl">จัดการสัญญาเช่า</CardTitle>
              <CardDescription>จัดเก็บไฟล์สัญญาและดูประวัติแบบ PDF ได้ง่าย</CardDescription>
            </CardHeader>
          </Card>

          <Card className="shadow-lg hover:shadow-xl transition rounded-2xl">
            <CardHeader>
              <CardTitle className="text-xl">ชำระค่าเช่า</CardTitle>
              <CardDescription>รองรับการชำระผ่าน PromptPay QR และอัปโหลดสลิป</CardDescription>
            </CardHeader>
          </Card>

          <Card className="shadow-lg hover:shadow-xl transition rounded-2xl">
            <CardHeader>
              <CardTitle className="text-xl">แจ้งปัญหา</CardTitle>
              <CardDescription>ติดตามสถานะและแจ้งทีมงานได้โดยตรง</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-black text-white text-center py-6">
        <p className="text-sm">© {new Date().getFullYear()} ระบบสัญญาเช่าพื้นที่ | All rights reserved</p>
      </footer>
    </div>
  )
}

