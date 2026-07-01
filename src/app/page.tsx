"use client"

import React, { useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login/teacher")
    } else if (status === "authenticated" && session?.user) {
      const role = (session.user as any).role
      if (role === "VENDOR") router.push("/vendor/dashboard")
      else if (role === "TEACHER") router.push("/teacher/dashboard")
      else if (role === "ADMIN") router.push("/admin/dashboard")
    }
  }, [session, status, router])

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="flex flex-col items-center space-y-4">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground font-medium">Redirecting you to dashboard...</p>
      </div>
    </div>
  )
}
