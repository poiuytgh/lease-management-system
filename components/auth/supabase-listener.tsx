"use client"

import { useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

// Keeps Supabase auth session in sync between client and server via cookies
export function SupabaseListener() {
  const supabase = createClient()

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      // Inform the server about auth changes so it can set/clear cookies
      fetch("/auth/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event, session }),
      }).catch(() => {
        // noop – best-effort cookie sync
      })
    })

    return () => {
      data.subscription.unsubscribe()
    }
  }, [supabase])

  return null
}

