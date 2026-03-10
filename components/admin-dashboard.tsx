'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Field, FieldLabel, FieldGroup } from '@/components/ui/field'
import {
  Package,
  Users,
  AlertTriangle,
  Lock,
  Truck,
  CheckCircle2,
  Clock,
  Plus,
  Eye,
  UserPlus,
  Gavel,
} from 'lucide-react'
import { createOrder, assignDriver, submitDeliveryProof, confirmDelivery, resolveDispute } from '@/lib/escrow-actions'
import type { Order, Profile, Dispute } from '@/lib/types'

interface AdminDashboardProps {
  orders: (Order & { customer?: Profile; driver?: Profile })[]
  drivers: Profile[]
  disputes: (Dispute & { order?: Order; raised_by_user?: Profile })[]
  stats: {
    totalOrders: number
    activeOrders: number
    openDisputes: number
    totalInEscrow: number
  }
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/10 text-yellow-600',
  locked: 'bg-blue-500/10 text-blue-600',
  in_transit: 'bg-purple-500/10 text-purple-600',
  delivered: 'bg-green-500/10 text-green-600',
  completed: 'bg-green-500/10 text-green-600',
  disputed: 'bg-red-500/10 text-red-600',
  refunded: 'bg-gray-500/10 text-gray-600',
}

export function AdminDashboard({ orders, drivers, disputes, stats }: AdminDashboardProps) {
  const [createOrderOpen, setCreateOrderOpen] = useState(false)
  const [submitProofOpen, setSubmitProofOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleCreateOrder = async (formData: FormData) => {
    setLoading(true)
    setError(null)
    const result = await createOrder(formData)
    if (result.error) {
      setError(result.error)
    } else {
      setCreateOrderOpen(false)
    }
    setLoading(false)
  }

  const handleAssignDriver = async (orderId: string, driverId: string) => {
    setLoading(true)
    const result = await assignDriver(orderId, driverId)
    if (result.error) {
      alert(result.error)
    }
    setLoading(false)
  }

  const handleSubmitProof = async (formData: FormData) => {
    setLoading(true)
    setError(null)
    const result = await submitDeliveryProof(formData)
    if (result.error) {
      setError(result.error)
    } else {
      setSubmitProofOpen(false)
      setSelectedOrder(null)
    }
    setLoading(false)
  }

  const handleConfirmDelivery = async (orderId: string) => {
    setLoading(true)
    const result = await confirmDelivery(orderId)
    if (result.error) {
      alert(result.error)
    }
    setLoading(false)
  }

  const handleResolveDispute = async (formData: FormData) => {
    setLoading(true)
    const result = await resolveDispute(formData)
    if (result.error) {
      alert(result.error)
    }
    setLoading(false)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Manage orders, drivers, and disputes
          </p>
        </div>
        <Dialog open={createOrderOpen} onOpenChange={setCreateOrderOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Order
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Order</DialogTitle>
              <DialogDescription>
                Create a new escrow order and lock funds
              </DialogDescription>
            </DialogHeader>
            <form action={handleCreateOrder}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="description">Description</FieldLabel>
                  <Input id="description" name="description" placeholder="Package description" required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="pickup_address">Pickup Address</FieldLabel>
                  <Input id="pickup_address" name="pickup_address" placeholder="123 Main St" required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="delivery_address">Delivery Address</FieldLabel>
                  <Input id="delivery_address" name="delivery_address" placeholder="456 Oak Ave" required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="amount">Amount ($)</FieldLabel>
                  <Input id="amount" name="amount" type="number" step="0.01" min="0.01" placeholder="100.00" required />
                </Field>
              </FieldGroup>
              {error && (
                <div className="mt-4 p-3 bg-destructive/10 text-destructive text-sm rounded-md">
                  {error}
                </div>
              )}
              <div className="flex justify-end gap-2 mt-6">
                <Button type="button" variant="outline" onClick={() => setCreateOrderOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Order'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOrders}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Orders</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeOrders}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Open Disputes</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.openDisputes}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total in Escrow</CardTitle>
            <Lock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalInEscrow.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Orders</CardTitle>
          <CardDescription>Manage escrow orders and assign drivers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 font-medium text-muted-foreground">Order</th>
                  <th className="pb-3 font-medium text-muted-foreground">Customer</th>
                  <th className="pb-3 font-medium text-muted-foreground">Driver</th>
                  <th className="pb-3 font-medium text-muted-foreground">Amount</th>
                  <th className="pb-3 font-medium text-muted-foreground">Status</th>
                  <th className="pb-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b">
                    <td className="py-4">
                      <div>
                        <p className="font-medium">{order.order_number}</p>
                        <p className="text-sm text-muted-foreground truncate max-w-[150px]">
                          {order.description}
                        </p>
                      </div>
                    </td>
                    <td className="py-4">
                      <p className="text-sm">{order.customer?.full_name || order.customer?.email}</p>
                    </td>
                    <td className="py-4">
                      {order.driver ? (
                        <p className="text-sm">{order.driver.full_name || order.driver.email}</p>
                      ) : order.status === 'locked' ? (
                        <Select onValueChange={(value) => handleAssignDriver(order.id, value)}>
                          <SelectTrigger className="w-[140px]">
                            <SelectValue placeholder="Assign driver" />
                          </SelectTrigger>
                          <SelectContent>
                            {drivers.map((driver) => (
                              <SelectItem key={driver.id} value={driver.id}>
                                {driver.full_name || driver.email}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <span className="text-sm text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="py-4">
                      <p className="font-semibold">${order.escrow_amount.toFixed(2)}</p>
                    </td>
                    <td className="py-4">
                      <Badge variant="secondary" className={statusColors[order.status]}>
                        {order.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        {order.status === 'in_transit' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedOrder(order)
                              setSubmitProofOpen(true)
                            }}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Submit Proof
                          </Button>
                        )}
                        {order.status === 'delivered' && (
                          <Button
                            size="sm"
                            onClick={() => handleConfirmDelivery(order.id)}
                            disabled={loading}
                          >
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            Confirm
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-muted-foreground">
                      No orders yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Submit Proof Dialog */}
      <Dialog open={submitProofOpen} onOpenChange={setSubmitProofOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit Delivery Proof</DialogTitle>
            <DialogDescription>
              Upload proof of delivery for order {selectedOrder?.order_number}
            </DialogDescription>
          </DialogHeader>
          <form action={handleSubmitProof}>
            <input type="hidden" name="order_id" value={selectedOrder?.id || ''} />
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="proof_type">Proof Type</FieldLabel>
                <Select name="proof_type" defaultValue="photo">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="photo">Photo</SelectItem>
                    <SelectItem value="signature">Signature</SelectItem>
                    <SelectItem value="code">Confirmation Code</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="proof_url">Proof URL (optional)</FieldLabel>
                <Input id="proof_url" name="proof_url" placeholder="https://..." />
              </Field>
              <Field>
                <FieldLabel htmlFor="confirmation_code">Confirmation Code (optional)</FieldLabel>
                <Input id="confirmation_code" name="confirmation_code" placeholder="Enter code" />
              </Field>
              <Field>
                <FieldLabel htmlFor="notes">Notes</FieldLabel>
                <Textarea id="notes" name="notes" placeholder="Additional notes..." />
              </Field>
            </FieldGroup>
            {error && (
              <div className="mt-4 p-3 bg-destructive/10 text-destructive text-sm rounded-md">
                {error}
              </div>
            )}
            <div className="flex justify-end gap-2 mt-6">
              <Button type="button" variant="outline" onClick={() => setSubmitProofOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Proof'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Disputes */}
      {disputes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Open Disputes
            </CardTitle>
            <CardDescription>Disputes requiring admin resolution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {disputes.map((dispute) => (
                <div key={dispute.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-medium">Order: {dispute.order?.order_number}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Raised by: {dispute.raised_by_user?.full_name || dispute.raised_by_user?.email}
                      </p>
                      <p className="text-sm mt-2">{dispute.reason}</p>
                    </div>
                    <form action={handleResolveDispute} className="flex gap-2">
                      <input type="hidden" name="dispute_id" value={dispute.id} />
                      <input type="hidden" name="notes" value="Resolved by admin" />
                      <Button
                        type="submit"
                        name="resolution"
                        value="resolved_buyer"
                        size="sm"
                        variant="outline"
                        disabled={loading}
                      >
                        Refund Buyer
                      </Button>
                      <Button
                        type="submit"
                        name="resolution"
                        value="resolved_seller"
                        size="sm"
                        disabled={loading}
                      >
                        Pay Seller
                      </Button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
