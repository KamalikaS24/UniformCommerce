"use client"

import React, { useEffect, useState } from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { School, Users, Settings } from "lucide-react"

export default function AdminDashboard() {
  const [schools, setSchools] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadSchools() {
      try {
        const res = await fetch("/api/schools")
        if (res.ok) {
          const data = await res.json()
          setSchools(data)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    loadSchools()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">System Admin Console</h1>
        <p className="text-muted-foreground mt-1">Manage global schools records and teachers accounts.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Schools</h3>
            <School className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold">{schools.length}</div>
            <p className="text-[10px] text-muted-foreground mt-1">Schools currently registered</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
