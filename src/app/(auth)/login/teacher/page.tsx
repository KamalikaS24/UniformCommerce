"use client"

import React, { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { loginSchema } from "@/lib/validations"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { School } from "lucide-react"

type LoginInput = z.infer<typeof loginSchema>

export default function TeacherLogin() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "teacher.gvm@school.com",
      password: "password123",
    }
  })

  const onSubmit = async (data: LoginInput) => {
    setLoading(true)
    try {
      const res = await signIn("credentials", {
        redirect: false,
        email: data.email,
        password: data.password,
        role: "TEACHER",
      })

      if (res?.error) {
        toast({
          title: "Authentication Failed",
          description: "Invalid credentials. Please verify and retry.",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Logged In Successfully",
          description: "Welcome to the Uniform Teacher Portal.",
        })
        router.push("/teacher/dashboard")
      }
    } catch (e) {
      toast({
        title: "Error occurred",
        description: "Something went wrong. Please check your network.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background px-4">
      <Card className="w-full max-w-md shadow-lg border-muted">
        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center mb-2">
            <div className="p-3 bg-muted rounded-full">
              <School className="h-6 w-6 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">Teacher Registry Portal</CardTitle>
          <CardDescription>Enter credentials to select school and update measurements.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register("email")} placeholder="teacher.gvm@school.com" />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
              </div>
              <Input id="password" type="password" {...register("password")} />
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-3">
            <Button className="w-full" type="submit" disabled={loading}>
              {loading ? "Authenticating..." : "Sign In to Teacher Hub"}
            </Button>
            <div className="text-xs text-center text-muted-foreground flex justify-center space-x-2">
              <span className="cursor-pointer underline" onClick={() => router.push("/login/vendor")}>Vendor Portal</span>
              <span>•</span>
              <span className="cursor-pointer underline" onClick={() => router.push("/login/admin")}>Admin Console</span>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
