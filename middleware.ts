import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          response = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    },
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Protect admin API routes
  if (request.nextUrl.pathname.startsWith("/api/admin")) {
    if (!user) {
      return NextResponse.json({ error: "กรุณาเข้าสู่ระบบก่อน" }, { status: 401 })
    }

    try {
      const dbUser = await prisma.user.findUnique({
        where: { email: user.email! },
      })

      if (!dbUser || !["ADMIN", "STAFF", "READONLY"].includes(dbUser.role)) {
        return NextResponse.json({ error: "คุณไม่มีสิทธิ์เข้าถึง API นี้" }, { status: 403 })
      }

      // Add user info to headers for API routes
      response.headers.set("x-user-id", dbUser.id)
      response.headers.set("x-user-role", dbUser.role)
    } catch (error) {
      console.error("Error checking user role:", error)
      return NextResponse.json({ error: "เกิดข้อผิดพลาดในการตรวจสอบสิทธิ์" }, { status: 500 })
    }
  }

  // Protect user API routes
  if (
    request.nextUrl.pathname.startsWith("/api") &&
    !request.nextUrl.pathname.startsWith("/api/admin") &&
    !request.nextUrl.pathname.startsWith("/api/promptpay")
  ) {
    if (!user) {
      return NextResponse.json({ error: "กรุณาเข้าสู่ระบบก่อน" }, { status: 401 })
    }

    try {
      const dbUser = await prisma.user.findUnique({
        where: { email: user.email! },
      })

      if (!dbUser) {
        return NextResponse.json({ error: "ไม่พบข้อมูลผู้ใช้" }, { status: 404 })
      }

      // Add user info to headers for API routes
      response.headers.set("x-user-id", dbUser.id)
      response.headers.set("x-user-role", dbUser.role)
    } catch (error) {
      console.error("Error checking user:", error)
      return NextResponse.json({ error: "เกิดข้อผิดพลาดในการตรวจสอบผู้ใช้" }, { status: 500 })
    }
  }

  // Protect admin routes
  if (request.nextUrl.pathname.startsWith("/admin")) {
    if (!user) {
      const redirectUrl = new URL("/login", request.url)
      redirectUrl.searchParams.set("message", "กรุณาเข้าสู่ระบบก่อน")
      return NextResponse.redirect(redirectUrl)
    }

    // Check user role in database
    try {
      const dbUser = await prisma.user.findUnique({
        where: { email: user.email! },
      })

      if (!dbUser || !["ADMIN", "STAFF", "READONLY"].includes(dbUser.role)) {
        const redirectUrl = new URL("/dashboard", request.url)
        redirectUrl.searchParams.set("message", "คุณไม่มีสิทธิ์เข้าถึงหน้านี้")
        return NextResponse.redirect(redirectUrl)
      }
    } catch (error) {
      console.error("Error checking user role:", error)
      return NextResponse.redirect(new URL("/login", request.url))
    }
  }

  // Protect dashboard routes
  if (request.nextUrl.pathname.startsWith("/dashboard")) {
    if (!user) {
      const redirectUrl = new URL("/login", request.url)
      redirectUrl.searchParams.set("message", "กรุณาเข้าสู่ระบบก่อน")
      return NextResponse.redirect(redirectUrl)
    }
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
