"use client"

import React, { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Search, Printer, ChevronDown, CheckCircle } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"

interface MeasurementType {
  id: string
  chest: number | null
  waist: number | null
  shoulder: number | null
  sleeveLength: number | null
  shirtLength: number | null
  neck: number | null
  hip: number | null
  rise: number | null
  thigh: number | null
  knee: number | null
  bottom: number | null
  inseam: number | null
  outseam: number | null
  pantLength: number | null
  skirtLength: number | null
  blazerLength: number | null
  shoeSize: number | null
  tailorNotes: string | null
  additionalNotes: string | null
}

interface OrderItemType {
  id: string
  uniformType: string
  quantity: number
  measurementMode: string
  size: string | null
  measurementId: string | null
  measurement: MeasurementType | null
  student: {
    name: string
    studentId: string
    admissionNumber: string
    class: string
    section: string
    gender: string
    school: { name: string }
  }
}

export default function VendorStudents() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [items, setItems] = useState<OrderItemType[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  // Editing measurement modal states
  const [selectedItem, setSelectedItem] = useState<OrderItemType | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [chest, setChest] = useState("")
  const [waist, setWaist] = useState("")
  const [shoulder, setShoulder] = useState("")
  const [sleeveLength, setSleeveLength] = useState("")
  const [shirtLength, setShirtLength] = useState("")
  const [neck, setNeck] = useState("")
  const [hip, setHip] = useState("")
  const [pantLength, setPantLength] = useState("")
  const [tailorNotes, setTailorNotes] = useState("")
  const [saving, setSaving] = useState(false)

  const loadItems = async () => {
    setLoading(true)
    try {
      // Fetch matching order details with details
      const res = await fetch(`/api/orders`)
      if (res.ok) {
        const ordersData = await res.json()
        // Flatten orderItems across all orders
        const flattened: OrderItemType[] = []
        ordersData.forEach((order: any) => {
          order.orderItems.forEach((oi: any) => {
            flattened.push({
              ...oi,
              student: {
                ...oi.student,
                school: order.school
              }
            })
          })
        })
        setItems(flattened)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadItems()
  }, [])

  const handleEditClick = (item: OrderItemType) => {
    setSelectedItem(item)
    const m = item.measurement
    setChest(m?.chest ? String(m.chest) : "")
    setWaist(m?.waist ? String(m.waist) : "")
    setShoulder(m?.shoulder ? String(m.shoulder) : "")
    setSleeveLength(m?.sleeveLength ? String(m.sleeveLength) : "")
    setShirtLength(m?.shirtLength ? String(m.shirtLength) : "")
    setNeck(m?.neck ? String(m.neck) : "")
    setHip(m?.hip ? String(m.hip) : "")
    setPantLength(m?.pantLength ? String(m.pantLength) : "")
    setTailorNotes(m?.tailorNotes || "")
    setEditOpen(true)
  }

  const handleSaveMeasurements = async () => {
    if (!selectedItem) return
    setSaving(true)
    try {
      const res = await fetch("/api/measurements", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          measurementId: selectedItem.measurementId,
          orderItemId: selectedItem.id,
          chest: chest ? Number(chest) : null,
          waist: waist ? Number(waist) : null,
          shoulder: shoulder ? Number(shoulder) : null,
          sleeveLength: sleeveLength ? Number(sleeveLength) : null,
          shirtLength: shirtLength ? Number(shirtLength) : null,
          neck: neck ? Number(neck) : null,
          hip: hip ? Number(hip) : null,
          pantLength: pantLength ? Number(pantLength) : null,
          tailorNotes: tailorNotes || null,
        })
      })

      if (res.ok) {
        toast({
          title: "Measurements Updated",
          description: "Stitching specifications locked.",
        })
        setEditOpen(false)
        loadItems()
      } else {
        toast({
          title: "Failed to Update",
          description: "Please check that specifications are numeric values.",
          variant: "destructive",
        })
      }
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  const filteredItems = items.filter(item => {
    const s = search.toLowerCase()
    return (
      item.student.name.toLowerCase().includes(s) ||
      item.student.studentId.toLowerCase().includes(s) ||
      item.student.admissionNumber.toLowerCase().includes(s) ||
      item.uniformType.toLowerCase().includes(s)
    )
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Measurements Ledger</h1>
          <p className="text-muted-foreground mt-1">Review specifications, print tailoring sheets, and customize values.</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search Student, ID, Admission No..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="h-40 bg-muted animate-pulse rounded-lg" />
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-10 border bg-muted/10 rounded-lg">
          <p className="text-muted-foreground text-sm">No items found matching searches.</p>
        </div>
      ) : (
        <div className="bg-card border rounded-lg overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="p-4 font-semibold text-muted-foreground">Student ID</th>
                <th className="p-4 font-semibold text-muted-foreground">Name</th>
                <th className="p-4 font-semibold text-muted-foreground">School</th>
                <th className="p-4 font-semibold text-muted-foreground">Uniform Item</th>
                <th className="p-4 font-semibold text-muted-foreground">Mode</th>
                <th className="p-4 font-semibold text-muted-foreground">Specification details</th>
                <th className="p-4 font-semibold text-muted-foreground text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => {
                const isManual = item.measurementMode === "MANUAL"
                const specLabel = isManual
                  ? `Chest: ${item.measurement?.chest || "-"}, Waist: ${item.measurement?.waist || "-"}, Lgth: ${item.measurement?.shirtLength || item.measurement?.pantLength || "-"}`
                  : `Size: ${item.size}`
                return (
                  <tr key={item.id} className="border-b hover:bg-muted/10 transition-colors">
                    <td className="p-4 font-mono text-xs font-semibold">{item.student.studentId}</td>
                    <td className="p-4">
                      <div className="font-semibold">{item.student.name}</div>
                      <div className="text-xs text-muted-foreground">{item.student.class} - {item.student.section}</div>
                    </td>
                    <td className="p-4">{item.student.school.name}</td>
                    <td className="p-4 font-medium">{item.uniformType.replace(/_/g, ' ')}</td>
                    <td className="p-4">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isManual ? 'bg-orange-100 text-orange-800' : 'bg-slate-100 text-slate-800'}`}>
                        {item.measurementMode}
                      </span>
                    </td>
                    <td className="p-4 text-xs font-mono">{specLabel}</td>
                    <td className="p-4 text-right space-x-2">
                      <Button size="sm" variant="outline" className="space-x-1" onClick={() => handleEditClick(item)}>
                        <span>Edit Measure</span>
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => window.print()} title="Print Measurement Sheet">
                        <Printer className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Measurement Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Customize Tailoring Measurements</DialogTitle>
            <DialogDescription>Modify manual dimensions for uniform production. (Values in Inches)</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4">
            <div className="space-y-1">
              <Label className="text-xs">Chest</Label>
              <Input type="number" step="0.1" value={chest} onChange={(e) => setChest(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Waist</Label>
              <Input type="number" step="0.1" value={waist} onChange={(e) => setWaist(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Shoulder</Label>
              <Input type="number" step="0.1" value={shoulder} onChange={(e) => setShoulder(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Sleeve Length</Label>
              <Input type="number" step="0.1" value={sleeveLength} onChange={(e) => setSleeveLength(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Shirt Length</Label>
              <Input type="number" step="0.1" value={shirtLength} onChange={(e) => setShirtLength(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Neck</Label>
              <Input type="number" step="0.1" value={neck} onChange={(e) => setNeck(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Hip</Label>
              <Input type="number" step="0.1" value={hip} onChange={(e) => setHip(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Pant/Skirt Length</Label>
              <Input type="number" step="0.1" value={pantLength} onChange={(e) => setPantLength(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1 mt-4">
            <Label className="text-xs">Tailor Instructions / Special Remarks</Label>
            <Input value={tailorNotes} onChange={(e) => setTailorNotes(e.target.value)} placeholder="e.g. Loose fitting request" />
          </div>
          <DialogFooter className="pt-4">
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveMeasurements} disabled={saving}>
              {saving ? "Saving..." : "Save Specifications"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
