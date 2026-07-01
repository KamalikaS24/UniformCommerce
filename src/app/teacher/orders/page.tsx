"use client"

import React, { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { ClipboardCheck, Sparkles, CheckCircle2, ChevronRight, ChevronLeft, Plus, Trash } from "lucide-react"

// Complete lists of supporting uniform items from specifications
const UNIFORM_ITEMS = [
  "Half Sleeve Shirt",
  "Full Sleeve Shirt",
  "Pant",
  "Short",
  "Skirt",
  "Pinafore",
  "Salwar",
  "Kurta",
  "Blazer",
  "Sweater",
  "Tie",
  "Belt",
  "Socks",
  "Shoes",
  "Sports T-Shirt",
  "Track Pant"
]

const DEFAULT_SIZES = ["24", "26", "28", "30", "32", "34", "36", "38", "40", "42", "44", "46", "48"]

import { Suspense } from "react"

function TeacherOrdersContent() {
  const { data: session } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()

  const schoolId = session?.user ? (session.user as any).schoolId : null
  const [students, setStudents] = useState<StudentType[]>([])
  const [selectedStudentId, setSelectedStudentId] = useState("")
  const [step, setStep] = useState(1)
  const [itemsList, setItemsList] = useState<any[]>([])
  const [submitting, setSubmitting] = useState(false)

  // Load students of active school
  useEffect(() => {
    async function loadStudents() {
      if (!schoolId) return
      try {
        const res = await fetch(`/api/students?schoolId=${schoolId}`)
        if (res.ok) {
          const data = await res.json()
          setStudents(data)
          // Preselect if query param passed
          const queryId = searchParams.get("studentId")
          if (queryId) {
            setSelectedStudentId(queryId)
          }
        }
      } catch (e) {
        console.error(e)
      }
    }
    loadStudents()
  }, [schoolId, searchParams])

  const addNewItem = () => {
    setItemsList([
      ...itemsList,
      {
        uniformType: "Half Sleeve Shirt",
        quantity: 1,
        measurementMode: "SIZE",
        size: "30",
        measurement: {
          chest: 0, waist: 0, shoulder: 0, sleeveLength: 0, shirtLength: 0, neck: 0,
          hip: 0, rise: 0, thigh: 0, knee: 0, bottom: 0, inseam: 0, outseam: 0, pantLength: 0,
          skirtLength: 0, blazerLength: 0, shoeSize: 0, additionalNotes: "", tailorNotes: ""
        }
      }
    ])
  }

  const updateItem = (index: number, key: string, val: any) => {
    const copy = [...itemsList]
    copy[index][key] = val
    setItemsList(copy)
  }

  const updateItemMeasurement = (index: number, key: string, val: any) => {
    const copy = [...itemsList]
    copy[index].measurement[key] = val
    setItemsList(copy)
  }

  const removeItem = (index: number) => {
    const copy = [...itemsList]
    copy.splice(index, 1)
    setItemsList(copy)
  }

  const handleNextStep = () => {
    if (!selectedStudentId) {
      toast({
        title: "Selection Required",
        description: "Please select a student to start order placement.",
        variant: "destructive",
      })
      return
    }
    if (step === 1) {
      if (itemsList.length === 0) {
        addNewItem() // Seed initial empty item layout to configure
      }
      setStep(2)
    }
  }

  const submitOrder = async () => {
    setSubmitting(true)
    try {
      const payload = {
        studentId: selectedStudentId,
        items: itemsList.map((item) => ({
          uniformType: item.uniformType.toUpperCase().replace(/\s+/g, '_'),
          quantity: Number(item.quantity),
          measurementMode: item.measurementMode,
          size: item.measurementMode === 'SIZE' ? item.size : null,
          measurement: item.measurementMode === 'MANUAL' ? {
            chest: Number(item.measurement.chest) || null,
            waist: Number(item.measurement.waist) || null,
            shoulder: Number(item.measurement.shoulder) || null,
            sleeveLength: Number(item.measurement.sleeveLength) || null,
            shirtLength: Number(item.measurement.shirtLength) || null,
            neck: Number(item.measurement.neck) || null,
            hip: Number(item.measurement.hip) || null,
            rise: Number(item.measurement.rise) || null,
            thigh: Number(item.measurement.thigh) || null,
            knee: Number(item.measurement.knee) || null,
            bottom: Number(item.measurement.bottom) || null,
            inseam: Number(item.measurement.inseam) || null,
            outseam: Number(item.measurement.outseam) || null,
            pantLength: Number(item.measurement.pantLength) || null,
            skirtLength: Number(item.measurement.skirtLength) || null,
            blazerLength: Number(item.measurement.blazerLength) || null,
            shoeSize: Number(item.measurement.shoeSize) || null,
            additionalNotes: item.measurement.additionalNotes || null,
            tailorNotes: item.measurement.tailorNotes || null,
          } : null,
        }))
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        toast({
          title: "Order Submitted",
          description: "Uniform request forwarded to the production queue.",
        })
        router.push("/teacher/students")
      } else {
        const err = await res.json()
        toast({
          title: "Order Submission Failed",
          description: err.error || "Please verify all measurement fields.",
          variant: "destructive",
        })
      }
    } catch (e) {
      toast({
        title: "Communication Error",
        description: "Failed to dispatch order specifications.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (!schoolId) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <h2 className="text-xl font-bold">No Active School Selected</h2>
        <p className="text-muted-foreground mt-2">Activate school under selector layout.</p>
      </div>
    )
  }

  const selectedStudent = students.find(s => s.id === selectedStudentId)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Submit Uniform Request</h1>
        <p className="text-muted-foreground mt-1 font-medium">Draft measurements order details.</p>
      </div>

      {/* Stepper logic */}
      <div className="flex items-center space-x-4 border bg-muted/20 p-3 rounded-lg text-sm font-semibold max-w-md">
        <span className={`px-2 py-0.5 rounded-full ${step === 1 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>1</span>
        <span>Configure Student Selection</span>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
        <span className={`px-2 py-0.5 rounded-full ${step === 2 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>2</span>
        <span>Item Details & Measurements</span>
      </div>

      {step === 1 ? (
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle>Allocate Student Target</CardTitle>
            <CardDescription>Select student from the current school registry catalog.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <Label>Select Student Name</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
              >
                <option value="">-- Choose Student --</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.class}-{s.section}) - {s.studentId}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between border-t pt-4">
            <Button variant="outline" onClick={() => router.push("/teacher/students")}>Cancel</Button>
            <Button className="space-x-1" onClick={handleNextStep}>
              <span>Proceed to Form</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="bg-muted/10 border p-4 rounded-lg flex justify-between items-center max-w-4xl">
            <div>
              <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Ordering Uniform For:</span>
              <h3 className="text-lg font-bold text-foreground">{selectedStudent?.name} ({selectedStudent?.class}-{selectedStudent?.section})</h3>
              <p className="text-xs text-muted-foreground font-mono">{selectedStudent?.studentId}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setStep(1)} className="space-x-1">
              <ChevronLeft className="h-4 w-4" />
              <span>Change Student</span>
            </Button>
          </div>

          <div className="space-y-6 max-w-4xl">
            {itemsList.map((item, index) => (
              <Card key={index} className="border-2 border-muted relative">
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-4 top-4 text-muted-foreground hover:text-destructive"
                  onClick={() => removeItem(index)}
                >
                  <Trash className="h-4 w-4" />
                </Button>
                <CardHeader>
                  <CardTitle className="text-base font-bold">Uniform Item Details #{index + 1}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <Label>Uniform Item Type</Label>
                      <select
                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1"
                        value={item.uniformType}
                        onChange={(e) => updateItem(index, "uniformType", e.target.value)}
                      >
                        {UNIFORM_ITEMS.map((u) => (
                          <option key={u} value={u}>{u}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <Label>Quantity</Label>
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, "quantity", Number(e.target.value))}
                      />
                    </div>

                    <div className="space-y-1">
                      <Label>Measurement Allocation Mode</Label>
                      <select
                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1"
                        value={item.measurementMode}
                        onChange={(e) => updateItem(index, "measurementMode", e.target.value)}
                      >
                        <option value="SIZE">Default Size Chart (Ready-made)</option>
                        <option value="MANUAL">Manual Measurement Form</option>
                      </select>
                    </div>
                  </div>

                  {item.measurementMode === "SIZE" ? (
                    <div className="space-y-1 max-w-xs">
                      <Label>Select Uniform Size</Label>
                      <select
                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1"
                        value={item.size}
                        onChange={(e) => updateItem(index, "size", e.target.value)}
                      >
                        {DEFAULT_SIZES.map((sz) => (
                          <option key={sz} value={sz}>{sz}</option>
                        ))}
                      </select>
                      <p className="text-[10px] text-muted-foreground">Applies standard size chart guidelines.</p>
                    </div>
                  ) : (
                    <div className="border bg-muted/10 rounded-lg p-4 space-y-4">
                      <h4 className="font-bold text-xs uppercase text-muted-foreground tracking-wider">Manual Specifications (Inches)</h4>

                      {/* shirt measurements */}
                      {(item.uniformType.toLowerCase().includes("shirt") || item.uniformType.toLowerCase().includes("kurta")) && (
                        <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
                          <div>
                            <Label className="text-[10px]">Chest</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.chest} onChange={(e) => updateItemMeasurement(index, "chest", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Waist</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.waist} onChange={(e) => updateItemMeasurement(index, "waist", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Shoulder</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.shoulder} onChange={(e) => updateItemMeasurement(index, "shoulder", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Sleeve Length</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.sleeveLength} onChange={(e) => updateItemMeasurement(index, "sleeveLength", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Shirt Length</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.shirtLength} onChange={(e) => updateItemMeasurement(index, "shirtLength", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Neck</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.neck} onChange={(e) => updateItemMeasurement(index, "neck", e.target.value)} />
                          </div>
                        </div>
                      )}

                      {/* pant measurements */}
                      {(item.uniformType.toLowerCase().includes("pant") || item.uniformType.toLowerCase().includes("short")) && (
                        <div className="grid grid-cols-2 md:grid-cols-9 gap-1">
                          <div>
                            <Label className="text-[10px]">Waist</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.waist} onChange={(e) => updateItemMeasurement(index, "waist", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Hip</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.hip} onChange={(e) => updateItemMeasurement(index, "hip", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Rise</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.rise} onChange={(e) => updateItemMeasurement(index, "rise", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Thigh</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.thigh} onChange={(e) => updateItemMeasurement(index, "thigh", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Knee</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.knee} onChange={(e) => updateItemMeasurement(index, "knee", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Bottom</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.bottom} onChange={(e) => updateItemMeasurement(index, "bottom", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Inseam</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.inseam} onChange={(e) => updateItemMeasurement(index, "inseam", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Outseam</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.outseam} onChange={(e) => updateItemMeasurement(index, "outseam", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Pant Lgth</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.pantLength} onChange={(e) => updateItemMeasurement(index, "pantLength", e.target.value)} />
                          </div>
                        </div>
                      )}

                      {/* skirt/pinafore */}
                      {(item.uniformType.toLowerCase().includes("skirt") || item.uniformType.toLowerCase().includes("pinafore") || item.uniformType.toLowerCase().includes("salwar")) && (
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <Label className="text-[10px]">Waist</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.waist} onChange={(e) => updateItemMeasurement(index, "waist", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Hip</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.hip} onChange={(e) => updateItemMeasurement(index, "hip", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Skirt Length</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.skirtLength} onChange={(e) => updateItemMeasurement(index, "skirtLength", e.target.value)} />
                          </div>
                        </div>
                      )}

                      {/* blazer */}
                      {item.uniformType.toLowerCase().includes("blazer") && (
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                          <div>
                            <Label className="text-[10px]">Chest</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.chest} onChange={(e) => updateItemMeasurement(index, "chest", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Waist</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.waist} onChange={(e) => updateItemMeasurement(index, "waist", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Shoulder</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.shoulder} onChange={(e) => updateItemMeasurement(index, "shoulder", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Sleeve</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.sleeveLength} onChange={(e) => updateItemMeasurement(index, "sleeveLength", e.target.value)} />
                          </div>
                          <div>
                            <Label className="text-[10px]">Blazer Length</Label>
                            <Input type="number" step="0.1" className="h-8 text-xs" value={item.measurement.blazerLength} onChange={(e) => updateItemMeasurement(index, "blazerLength", e.target.value)} />
                          </div>
                        </div>
                      )}

                      {/* shoes */}
                      {item.uniformType.toLowerCase().includes("shoes") && (
                        <div className="max-w-xs">
                          <Label className="text-[10px]">Shoe Size</Label>
                          <Input type="number" step="0.5" className="h-8 text-xs" value={item.measurement.shoeSize} onChange={(e) => updateItemMeasurement(index, "shoeSize", e.target.value)} />
                        </div>
                      )}

                      <div>
                        <Label className="text-[10px]">Additional Notes / Remarks</Label>
                        <Input className="h-8 text-xs" value={item.measurement.additionalNotes} onChange={(e) => updateItemMeasurement(index, "additionalNotes", e.target.value)} />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}

            <div className="flex justify-between items-center">
              <Button variant="outline" className="space-x-1" onClick={addNewItem}>
                <Plus className="h-4 w-4" />
                <span>Add Item to Order</span>
              </Button>

              <div className="space-x-3">
                <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                <Button onClick={submitOrder} disabled={submitting || itemsList.length === 0}>
                  {submitting ? "Submitting order specification..." : "Submit to Vendor"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

interface StudentType {
  id: string
  studentId: string
  name: string
  class: string
  section: string
}

export default function TeacherOrders() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center p-12">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    }>
      <TeacherOrdersContent />
    </Suspense>
  )
}
