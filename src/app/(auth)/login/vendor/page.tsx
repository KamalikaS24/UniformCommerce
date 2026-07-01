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
import { ShieldCheck } from "lucide-react"

type LoginInput = z.infer<typeof loginSchema>

export default function VendorLogin() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "vendor@uniforms.com",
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
        role: "VENDOR",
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
          description: "Welcome back to the Tiruppur Vendor Hub.",
        })
        router.push("/vendor/dashboard")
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
              <ShieldCheck className="h-6 w-6 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">Vendor Control Portal</CardTitle>
          <CardDescription>Enter credentials to access production queues and size settings.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register("email")} placeholder="vendor@uniforms.com" />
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
              {loading ? "Authenticating..." : "Sign In to Vendor Hub"}
            </Button>
            <div className="text-xs text-center text-muted-foreground flex justify-center space-x-2">
              <span className="cursor-pointer underline" onClick={() => router.push("/login/teacher")}>Teacher Portal</span>
              <span>•</span>
              <span className="cursor-pointer underline" onClick={() => router.push("/login/admin")}>Admin Console</span>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
