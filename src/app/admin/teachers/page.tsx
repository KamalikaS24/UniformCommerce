"use client"

import React from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"

export default function AdminTeachers() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Manage Teachers</h1>
        <p className="text-muted-foreground mt-1">Associate teacher login logins with schools.</p>
      </div>

      <div className="bg-card border rounded-lg p-6 text-center text-muted-foreground">
        Teachers are configured via central seeding. Production setup integrates credentials matching standard directory formats.
      </div>
    </div>
  )
}
