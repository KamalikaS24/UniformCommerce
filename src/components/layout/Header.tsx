"use client"

import React from "react"
import { useSession } from "next-auth/react"
import { ChevronRight, Sun, Moon } from "lucide-react"
import { useTheme } from "next-themes"

export function AppHeader() {
  const { data: session } = useSession()
  const { theme, setTheme } = useTheme()

  return (
    <header className="h-14 border-b bg-card px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>Tiruppur Hub</span>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground font-medium capitalize">
          {session?.user ? (session.user as any).role.toLowerCase() : "dashboard"} Portal
        </span>
      </div>

      <div className="flex items-center space-x-4">
        {/* Dark Mode toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="p-2 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Toggle theme"
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </button>

        {session?.user && (
          <div className="flex items-center space-x-2 text-xs">
            <span className="font-semibold text-foreground">{session.user.name || "User"}</span>
            <span className="h-2 w-2 rounded-full bg-emerald-500" title="Connected" />
          </div>
        )}
      </div>
    </header>
  )
}
