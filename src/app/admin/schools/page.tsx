"use client"

import React, { useEffect, useState } from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"

export default function AdminSchools() {
  const [schools, setSchools] = useState<any[]>([])

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/schools")
      if (res.ok) {
        const data = await res.json()
        setSchools(data)
      }
    }
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Manage Schools</h1>
        <p className="text-muted-foreground mt-1">Configure active school prefixes and metadata information.</p>
      </div>

      <div className="bg-card border rounded-lg">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="p-4 font-semibold text-muted-foreground">School Name</th>
              <th className="p-4 font-semibold text-muted-foreground">Prefix Code</th>
              <th className="p-4 font-semibold text-muted-foreground">Address</th>
              <th className="p-4 font-semibold text-muted-foreground">Contact</th>
            </tr>
          </thead>
          <tbody>
            {schools.map((s) => (
              <tr key={s.id} className="border-b hover:bg-muted/10">
                <td className="p-4 font-semibold">{s.name}</td>
                <td className="p-4 font-mono font-bold text-xs">{s.code}</td>
                <td className="p-4">{s.address || "Tiruppur"}</td>
                <td className="p-4">{s.phone}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
