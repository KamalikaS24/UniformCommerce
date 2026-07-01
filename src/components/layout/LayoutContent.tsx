"use client"

import React from "react"
import { useSession, SessionProvider } from "next-auth/react"
import { ThemeProvider } from "next-themes"
import { AppSidebar } from "@/components/layout/Sidebar"
import { AppHeader } from "@/components/layout/Header"
import { Toaster } from "@/components/ui/toaster"

export default function LayoutContent({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()

  if (!session) {
    return <>{children}</>
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <AppHeader />
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
