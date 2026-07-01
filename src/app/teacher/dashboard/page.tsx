"use client"

import React, { useEffect, useState } from "react"
import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { School, ArrowRight, CheckCircle2 } from "lucide-react"

interface SchoolType {
  id: string
  name: string
  code: string
  address: string | null
  phone: string | null
}

export default function TeacherDashboard() {
  const { data: session, update } = useSession()
  const router = useRouter()
  const { toast } = useToast()
  const [schools, setSchools] = useState<SchoolType[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchSchools() {
      try {
        const res = await fetch("/api/schools")
        if (res.ok) {
          const data = await res.json()
          setSchools(data)
        }
      } catch (e) {
        toast({
          title: "Error loading schools",
          description: "Could not download list of Tiruppur schools.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }
    fetchSchools()
  }, [toast])

  const selectSchool = async (school: SchoolType) => {
    // Save to NextAuth session token
    if (session) {
      const updated = await update({
        ...session,
        user: {
          ...session.user,
          schoolId: school.id,
          schoolName: school.name,
          schoolCode: school.code,
        }
      })
      toast({
        title: "School Selection Locked",
        description: `Active registry set to: ${school.name}.`,
      })
      router.push("/teacher/students")
    }
  }

  const currentSchoolId = session?.user ? (session.user as any).schoolId : null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Select School Registry</h1>
        <p className="text-muted-foreground mt-1">Select the campus registry you want to submit uniform requirements for.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="h-40" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {schools.map((school) => {
            const isActive = currentSchoolId === school.id
            return (
              <Card key={school.id} className={`flex flex-col justify-between border-2 transition-all ${isActive ? 'border-primary shadow-md' : 'border-muted hover:border-muted-foreground/30'}`}>
                <CardHeader className="space-y-1">
                  <div className="flex justify-between items-start">
                    <div className="p-2 bg-muted rounded-md text-primary">
                      <School className="h-5 w-5" />
                    </div>
                    {isActive && (
                      <span className="inline-flex items-center text-xs text-primary font-semibold space-x-1 bg-muted px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>Active</span>
                      </span>
                    )}
                  </div>
                  <CardTitle className="text-lg font-bold mt-2">{school.name}</CardTitle>
                  <CardDescription className="text-xs uppercase font-semibold text-muted-foreground tracking-wider">{school.code}</CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground pt-0">
                  <p className="line-clamp-2">{school.address || "Tiruppur, Tamil Nadu"}</p>
                </CardContent>
                <div className="p-6 pt-0 mt-auto">
                  <Button className="w-full justify-between" variant={isActive ? "secondary" : "default"} onClick={() => selectSchool(school)}>
                    <span>{isActive ? "Manage Registry" : "Select Registry"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
