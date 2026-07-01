"use client"

import React from "react"
import { SessionProvider } from "next-auth/react"
import { ThemeProvider } from "next-themes"
import LayoutContent from "@/components/layout/LayoutContent"
import { Toaster } from "@/components/ui/toaster"

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
        <LayoutContent>
          {children}
        </LayoutContent>
        <Toaster />
      </ThemeProvider>
    </SessionProvider>
  )
}
