"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import { cn } from "@/lib/utils"
import {
  School,
  Users,
  ClipboardList,
  BarChart3,
  LogOut,
  Sparkles,
  Settings,
  ShieldCheck,
  UserSquare,
} from "lucide-react"

export function AppSidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()

  const role = session?.user ? (session.user as any).role : null;
  const schoolName = session?.user ? (session.user as any).schoolName : null;

  const getLinks = () => {
    if (role === "VENDOR") {
      return [
        { href: "/vendor/dashboard", label: "Dashboard", icon: BarChart3 },
        { href: "/vendor/students", label: "Students & Measurements", icon: Users },
        { href: "/vendor/orders", label: "Uniform Orders", icon: ClipboardList },
        { href: "/vendor/reports", label: "Reports & Printing", icon: Sparkles },
      ]
    }
    if (role === "TEACHER") {
      return [
        { href: "/teacher/dashboard", label: "School Selection", icon: School },
        { href: "/teacher/students", label: "Students Registry", icon: Users },
        { href: "/teacher/orders", label: "Submit Orders", icon: ClipboardList },
      ]
    }
    if (role === "ADMIN") {
      return [
        { href: "/admin/dashboard", label: "System Metrics", icon: BarChart3 },
        { href: "/admin/schools", label: "Manage Schools", icon: School },
        { href: "/admin/teachers", label: "Manage Teachers", icon: UserSquare },
      ]
    }
    return []
  }

  const links = getLinks()

  if (!session) return null;

  return (
    <aside className="w-64 border-r bg-card flex flex-col justify-between h-screen sticky top-0">
      <div className="flex flex-col flex-1 p-4">
        {/* Header */}
        <div className="flex items-center space-x-2 px-2 py-3 border-b mb-6">
          <ShieldCheck className="h-6 w-6 text-primary" />
          <div>
            <h1 className="font-semibold text-sm leading-tight">Tiruppur Uniforms</h1>
            <p className="text-xs text-muted-foreground">Manager Hub</p>
          </div>
        </div>

        {/* Selected School indicator for teachers */}
        {role === "TEACHER" && schoolName && (
          <div className="mb-4 px-2 py-1.5 bg-muted rounded-md text-xs">
            <span className="font-medium text-muted-foreground block">Active School:</span>
            <span className="font-semibold text-foreground truncate block">{schoolName}</span>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon
            const isActive = pathname === link.href || pathname.startsWith(link.href + "/")
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center space-x-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{link.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Footer Profile with logout */}
      <div className="p-4 border-t flex items-center justify-between bg-muted/30">
        <div className="flex flex-col min-w-0 pr-2">
          <span className="text-xs font-semibold truncate text-foreground">{session?.user?.name || "User"}</span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wide">{role}</span>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: `/login/${role?.toLowerCase() || 'teacher'}` })}
          className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-muted rounded-md transition-colors"
          title="Sign Out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </aside>
  )
}
