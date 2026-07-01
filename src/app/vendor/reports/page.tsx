"use client"

import React from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"

export default function VendorReports() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reports Ledger</h1>
        <p className="text-muted-foreground mt-1">Review statistical summary and verify print reports.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Measurement Sheet</CardTitle>
            <CardDescription>Export tailoring instructions for cutting masters.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">Generates summary lists containing widths, waistlines, chest values, and remarks.</p>
            <button className="px-4 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-md shadow" onClick={() => window.print()}>
              Print Layout
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
