import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { storageService, type StorageBucket } from "@/lib/storage"

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "กรุณาเข้าสู่ระบบก่อน" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File
    const bucket = formData.get("bucket") as StorageBucket
    const path = formData.get("path") as string

    if (!file || !bucket || !path) {
      return NextResponse.json({ error: "ข้อมูลไม่ครบถ้วน" }, { status: 400 })
    }

    // Upload file to Supabase Storage
    const uploadResult = await storageService.uploadFile(bucket, path, file, {
      upsert: true,
    })

    // Get signed URL for immediate access
    const signedUrl = await storageService.getSignedUrl(bucket, path)

    return NextResponse.json({
      success: true,
      path: uploadResult.path,
      signedUrl,
    })
  } catch (error) {
    console.error("Error uploading file:", error)
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการอัปโหลดไฟล์" }, { status: 500 })
  }
}
