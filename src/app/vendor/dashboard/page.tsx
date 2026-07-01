"use client"

import React, { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import {
  Search,
  Filter,
  CheckCircle,
  Truck,
  Sparkles,
  ClipboardList,
  ChevronRight,
  TrendingUp,
  Printer,
  ChevronDown
} from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"

const ORDER_STATUSES = [
  "PENDING",
  "MEASUREMENT_VERIFIED",
  "CUTTING",
  "STITCHING",
  "QUALITY_CHECK",
  "READY",
  "DELIVERED"
]

export default function VendorDashboard() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [orders, setOrders] = useState<any[]>([])
  const [schools, setSchools] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedSchoolId, setSelectedSchoolId] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [search, setSearch] = useState("")

  // Modal actions
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null)
  const [statusOpen, setStatusOpen] = useState(false)
  const [newStatus, setNewStatus] = useState("")
  const [statusNotes, setStatusNotes] = useState("")
  const [updating, setUpdating] = useState(false)

  // Load metrics & lists
  const loadOrders = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/orders?schoolId=${selectedSchoolId}&status=${statusFilter}`)
      if (res.ok) {
        const data = await res.json()
        setOrders(data)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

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
      }
    }
    loadSchools()
  }, [])

  useEffect(() => {
    loadOrders()
  }, [selectedSchoolId, statusFilter])

  const handleUpdateStatus = async () => {
    if (!selectedOrder) return
    setUpdating(true)
    try {
      const res = await fetch("/api/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: selectedOrder.id,
          status: newStatus,
          notes: statusNotes,
        })
      })

      if (res.ok) {
        toast({
          title: "Order Status Updated",
          description: `Uniform order state changed to ${newStatus}.`,
        })
        setStatusOpen(false)
        loadOrders()
      } else {
        toast({
          title: "Error",
          description: "Failed to update order status.",
          variant: "destructive",
        })
      }
    } catch (e) {
      console.error(e)
    } finally {
      setUpdating(false)
    }
  }

  // Derived stats metrics
  const pendingOrdersCount = orders.filter(o => o.status !== "READY" && o.status !== "DELIVERED").length
  const readyOrdersCount = orders.filter(o => o.status === "READY").length
  const deliveredOrdersCount = orders.filter(o => o.status === "DELIVERED").length

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vendor Control Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage measurements workflow and orders pipeline status.</p>
        </div>
      </div>

      {/* Production stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Active Orders</h3>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold">{orders.length}</div>
            <p className="text-[10px] text-muted-foreground mt-1">Total matching filtered query</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">In Production</h3>
            <TrendingUp className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-orange-600">{pendingOrdersCount}</div>
            <p className="text-[10px] text-muted-foreground mt-1">Pending verification & cutting</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Ready for Dispatch</h3>
            <CheckCircle className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-blue-600">{readyOrdersCount}</div>
            <p className="text-[10px] text-muted-foreground mt-1">Stitching & QC completed</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Delivered</h3>
            <Truck className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-emerald-600">{deliveredOrdersCount}</div>
            <p className="text-[10px] text-muted-foreground mt-1">Fulfilled orders tally</p>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Filters */}
      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex flex-1 flex-col md:flex-row gap-2 w-full">
            <div className="w-full md:max-w-xs space-y-1">
              <Label className="text-xs">Filter School</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-1"
                value={selectedSchoolId}
                onChange={(e) => setSelectedSchoolId(e.target.value)}
              >
                <option value="">All Schools</option>
                {schools.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="w-full md:max-w-xs space-y-1">
              <Label className="text-xs">Filter Status</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm transition-colors focus-visible:outline-none"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Statuses</option>
                {ORDER_STATUSES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <Button variant="outline" className="space-x-1 self-end mt-4 md:mt-0" onClick={loadOrders}>
            <span>Refresh Tally</span>
          </Button>
        </CardContent>
      </Card>

      {/* Orders pipeline tabular layout */}
      {loading ? (
        <div className="h-40 bg-muted animate-pulse rounded-lg" />
      ) : orders.length === 0 ? (
        <div className="text-center py-10 border bg-muted/10 rounded-lg">
          <p className="text-muted-foreground text-sm">No production uniform orders found matching the filter criteria.</p>
        </div>
      ) : (
        <div className="bg-card border rounded-lg overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="p-4 font-semibold text-muted-foreground">Order ID</th>
                <th className="p-4 font-semibold text-muted-foreground">School Details</th>
                <th className="p-4 font-semibold text-muted-foreground">Student Name</th>
                <th className="p-4 font-semibold text-muted-foreground">Request Items</th>
                <th className="p-4 font-semibold text-muted-foreground">Status</th>
                <th className="p-4 font-semibold text-muted-foreground text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const studentName = order.orderItems[0]?.student?.name || "Multiple"
                const firstItem = order.orderItems[0]
                return (
                  <tr key={order.id} className="border-b hover:bg-muted/10 transition-colors">
                    <td className="p-4 font-mono text-xs font-semibold text-foreground">{order.id.slice(0, 8)}...</td>
                    <td className="p-4 font-semibold">{order.school.name}</td>
                    <td className="p-4">{studentName}</td>
                    <td className="p-4">
                      {order.orderItems.map((oi: any) => (
                        <div key={oi.id} className="text-xs">
                          {oi.uniformType.replace(/_/g, ' ')} (Qty: {oi.quantity})
                          <span className="font-semibold ml-1">[{oi.measurementMode}]</span>
                        </div>
                      ))}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${
                        order.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-800' :
                        order.status === 'READY' ? 'bg-blue-100 text-blue-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <Button size="sm" variant="outline" className="space-x-1" onClick={() => {
                        setSelectedOrder(order)
                        setNewStatus(order.status)
                        setStatusNotes("")
                        setStatusOpen(true)
                      }}>
                        <span>Update Status</span>
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Status Trigger Dialog */}
      <Dialog open={statusOpen} onOpenChange={setStatusOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Order Status</DialogTitle>
            <DialogDescription>Modify status of this uniform through cutting, stitching and delivery.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-1">
              <Label>Select New State</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm focus-visible:outline-none"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
              >
                {ORDER_STATUSES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <Label>Activity Notes / Tailor Updates</Label>
              <Input
                placeholder="e.g. Verified measurements, cutting done."
                value={statusNotes}
                onChange={(e) => setStatusNotes(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter className="pt-4">
            <Button variant="outline" onClick={() => setStatusOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateStatus} disabled={updating}>
              {updating ? "Updating..." : "Save Status"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
