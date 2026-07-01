"use client"

import React, { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { studentSchema } from "@/lib/validations"
import { useToast } from "@/hooks/use-toast"
import { Plus, Search, ChevronRight, UserPlus, ClipboardList, Printer } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { useRouter } from "next/navigation"
import QRCode from "react-qr-code"

interface StudentType {
  id: string
  studentId: string
  name: string
  admissionNumber: string
  class: string
  section: string
  gender: string
  parentName: string
  phone: string
  height: number | null
  weight: number | null
  remarks: string | null
  qrCode: string | null
  school: { name: string }
  orderItems: Array<{
    order: { status: string; id: string }
  }>
}

export default function TeacherStudents() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [students, setStudents] = useState<StudentType[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<StudentType | null>(null)
  const [qrOpen, setQrOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("all")

  const router = useRouter()
  const schoolId = session?.user ? (session.user as any).schoolId : null
  const schoolName = session?.user ? (session.user as any).schoolName : null

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: "",
      admissionNumber: "",
      class: "",
      section: "",
      gender: "MALE" as const,
      parentName: "",
      phone: "",
      height: undefined,
      weight: undefined,
      remarks: "",
    }
  })

  const loadStudents = async () => {
    if (!schoolId) return
    setLoading(true)
    try {
      const res = await fetch(`/api/students?schoolId=${schoolId}&search=${search}`)
      if (res.ok) {
        const data = await res.json()
        setStudents(data)
      }
    } catch (e) {
      toast({
        title: "Load Error",
        description: "Failed to download students list.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStudents()
  }, [schoolId, search])

  const onSubmit = async (data: any) => {
    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (res.ok) {
        toast({
          title: "Student Registered",
          description: `${data.name} added to school records.`,
        })
        setIsOpen(false)
        reset()
        loadStudents()
      } else {
        const err = await res.json()
        toast({
          title: "Registration Failed",
          description: err.error || "Please verify form details.",
          variant: "destructive",
        })
      }
    } catch (e) {
      toast({
        title: "Error",
        description: "Internal communication error.",
        variant: "destructive",
      })
    }
  }

  if (!schoolId) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <div className="p-4 bg-muted rounded-full text-muted-foreground">
          <Search className="h-10 w-10" />
        </div>
        <h2 className="text-xl font-bold">No Active School Selected</h2>
        <p className="text-muted-foreground max-w-sm">Please select a school campus under the School Selection dashboard first.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Students Registry</h1>
          <p className="text-muted-foreground mt-1">Registry ledger for {schoolName}.</p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="space-x-2">
              <UserPlus className="h-4 w-4" />
              <span>Add Student Record</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Register New Student</DialogTitle>
              <DialogDescription>Add demographic details to allocate uniforms size.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label>Student Full Name</Label>
                  <Input {...register("name")} placeholder="e.g. Rahul Kumar" />
                  {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>Admission Number</Label>
                  <Input {...register("admissionNumber")} placeholder="e.g. GVM2026101" />
                  {errors.admissionNumber && <p className="text-xs text-destructive">{errors.admissionNumber.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>Class</Label>
                  <Input {...register("class")} placeholder="e.g. VI or XI" />
                  {errors.class && <p className="text-xs text-destructive">{errors.class.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>Section</Label>
                  <Input {...register("section")} placeholder="e.g. A or B" />
                  {errors.section && <p className="text-xs text-destructive">{errors.section.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>Gender</Label>
                  <select {...register("gender")} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label>Parent / Guardian Name</Label>
                  <Input {...register("parentName")} placeholder="e.g. Sundar Raj" />
                  {errors.parentName && <p className="text-xs text-destructive">{errors.parentName.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>Parent Phone Number</Label>
                  <Input {...register("phone")} placeholder="10-digit mobile" />
                  {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label>Height (cm)</Label>
                    <Input type="number" step="0.1" {...register("height")} />
                  </div>
                  <div className="space-y-1">
                    <Label>Weight (kg)</Label>
                    <Input type="number" step="0.1" {...register("weight")} />
                  </div>
                </div>
              </div>
              <div className="space-y-1">
                <Label>Remarks / General Notes</Label>
                <Input {...register("remarks")} placeholder="Medical or tailor warnings" />
              </div>
              <DialogFooter className="pt-4">
                <Button variant="outline" type="button" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button type="submit">Save Student</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filter and search bar */}
      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search Name, Admission No, Parent Phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
            Total records: {students.length}
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 w-full bg-muted animate-pulse rounded-md" />
          ))}
        </div>
      ) : students.length === 0 ? (
        <div className="text-center py-10 bg-muted/20 border rounded-lg">
          <p className="text-muted-foreground text-sm">No student records found match the criteria.</p>
        </div>
      ) : (
        <div className="bg-card border rounded-lg overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="p-4 font-semibold text-muted-foreground">Student ID</th>
                <th className="p-4 font-semibold text-muted-foreground">Name</th>
                <th className="p-4 font-semibold text-muted-foreground">Admission No</th>
                <th className="p-4 font-semibold text-muted-foreground">Class & Sec</th>
                <th className="p-4 font-semibold text-muted-foreground">Parent Details</th>
                <th className="p-4 font-semibold text-muted-foreground text-center">QR Card</th>
                <th className="p-4 font-semibold text-muted-foreground text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => {
                const hasOrder = student.orderItems.length > 0
                return (
                  <tr key={student.id} className="border-b hover:bg-muted/10 transition-colors">
                    <td className="p-4 font-mono text-xs font-semibold text-foreground">{student.studentId}</td>
                    <td className="p-4 font-semibold text-foreground">{student.name}</td>
                    <td className="p-4">{student.admissionNumber}</td>
                    <td className="p-4">{student.class} - {student.section}</td>
                    <td className="p-4">
                      <div className="text-xs">
                        <span className="font-semibold block">{student.parentName}</span>
                        <span className="text-muted-foreground">{student.phone}</span>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <Button variant="outline" size="sm" className="space-x-1" onClick={() => { setSelectedStudent(student); setQrOpen(true); }}>
                        <span>View QR</span>
                      </Button>
                    </td>
                    <td className="p-4 text-right">
                      {hasOrder ? (
                        <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-1 rounded-md font-semibold">Ordered</span>
                      ) : (
                        <Button size="sm" className="space-x-1" onClick={() => router.push(`/teacher/orders?studentId=${student.id}`)}>
                          <span>Measure</span>
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* QR Details modal */}
      <Dialog open={qrOpen} onOpenChange={setQrOpen}>
        <DialogContent className="max-w-sm text-center">
          <DialogHeader>
            <DialogTitle>Student Badge Sticker</DialogTitle>
            <DialogDescription>Auto-generated code for identification scanning.</DialogDescription>
          </DialogHeader>
          {selectedStudent && (
            <div className="flex flex-col items-center justify-center p-6 space-y-4">
              <div className="p-4 bg-white border rounded-xl">
                <QRCode value={selectedStudent.qrCode || `STUDENT:${selectedStudent.studentId}`} size={160} />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-lg">{selectedStudent.name}</h3>
                <p className="text-xs text-muted-foreground font-mono">{selectedStudent.studentId}</p>
                <p className="text-xs font-semibold">{selectedStudent.class} - {selectedStudent.section} | {schoolName}</p>
              </div>
              <Button className="w-full space-x-2" variant="outline" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                <span>Print Sticker</span>
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
