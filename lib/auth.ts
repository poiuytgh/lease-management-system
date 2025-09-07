import { createClient } from "@/lib/supabase/server"
import { prisma } from "@/lib/prisma"
import { storageService } from "@/lib/storage"
import { redirect } from "next/navigation"
import type { User } from "@prisma/client"
import bcrypt from "bcryptjs"

export async function getCurrentUser(): Promise<User | null> {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  let dbUser = await prisma.user.findUnique({
    where: { email: user.email! },
  })

  // Auto-provision user in Prisma on first login when using Supabase Auth
  if (!dbUser) {
    const email = user.email!
    const baseUsername = (user.user_metadata?.username as string | undefined)?.trim() || email.split("@")[0]
    const passwordHash = await bcrypt.hash("external-auth", 10)

    let candidate = baseUsername.toLowerCase().replace(/[^a-z0-9_\.\-]/g, "_").slice(0, 24)
    if (!candidate) candidate = `user_${Math.random().toString(36).slice(2, 8)}`

    try {
      dbUser = await prisma.user.create({
        data: {
          email,
          username: candidate,
          password: passwordHash,
          role: "USER",
          avatarUrl: user.user_metadata?.avatar_url ?? null,
        },
      })
    } catch (e: any) {
      // If username is taken, retry with a random suffix
      if (e?.code === "P2002") {
        const fallback = `${candidate}_${Math.random().toString(36).slice(2, 6)}`
        dbUser = await prisma.user.create({
          data: {
            email,
            username: fallback,
            password: passwordHash,
            role: "USER",
            avatarUrl: user.user_metadata?.avatar_url ?? null,
          },
        })
      } else {
        throw e
      }
    }
  }

  // If avatar is stored in Supabase Storage, generate a fresh signed URL
  if (dbUser?.avatarUrl && dbUser.avatarUrl.startsWith("avatars/")) {
    try {
      const signed = await storageService.getSignedUrl("avatars", dbUser.avatarUrl)
      return { ...dbUser, avatarUrl: signed }
    } catch {
      // If signed URL generation fails, just return the raw user
      return dbUser
    }
  }

  return dbUser
}

export async function requireAuth() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  return user
}

export async function requireAdmin() {
  const user = await requireAuth()

  if (!["ADMIN", "STAFF", "READONLY"].includes(user.role)) {
    redirect("/dashboard")
  }

  return user
}
