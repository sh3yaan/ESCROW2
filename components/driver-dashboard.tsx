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
  Truck,
  Package,
  Wallet,
  CheckCircle2,
  MapPin,
  Clock,
  Camera,
  Upload,
  DollarSign,
} from 'lucide-react'
import { submitDeliveryProof } from '@/lib/escrow-actions'
import type { Profile, Order, DeliveryProof } from '@/lib/types'

interface DriverDashboardProps {
  profile: Profile
  orders: (Order & { customer?: Profile; delivery_proofs?: DeliveryProof[] })[]
  stats: {
    activeDeliveries: number
    completedDeliveries: number
    totalEarnings: number
    walletBalance: number
  }
}

const statusColors: Record<string, string> = {
  in_transit: 'bg-purple-500/10 text-purple-600',
  delivered: 'bg-green-500/10 text-green-600',
  completed: 'bg-green-500/10 text-green-600',
  disputed: 'bg-red-500/10 text-red-600',
}

export function DriverDashboard({ profile, orders, stats }: DriverDashboardProps) {
  const [proofDialogOpen, setProofDialogOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmitProof = async (formData: FormData) => {
    setLoading(true)
    setError(null)
    const result = await submitDeliveryProof(formData)
    if (result.error) {
      setError(result.error)
    } else {
      setProofDialogOpen(false)
      setSelectedOrder(null)
    }
    setLoading(false)
  }

  const activeOrders = orders.filter(o => ['in_transit', 'delivered'].includes(o.status))
  const completedOrders = orders.filter(o => o.status === 'completed')

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome, {profile.full_name?.split(' ')[0] || 'Driver'}
        </h1>
        <p className="text-muted-foreground">
          Manage your deliveries and upload proof of delivery
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Deliveries</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeDeliveries}</div>
            <p className="text-xs text-muted-foreground mt-1">In progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completedDeliveries}</div>
            <p className="text-xs text-muted-foreground mt-1">Total deliveries</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalEarnings.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Wallet Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.walletBalance.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">Available</p>
          </CardContent>
        </Card>
      </div>

      {/* Active Deliveries */}
      <Card>
        <CardHeader>
          <CardTitle>Active Deliveries</CardTitle>
          <CardDescription>Orders awaiting delivery or confirmation</CardDescription>
        </CardHeader>
        <CardContent>
          {activeOrders.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Truck className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No active deliveries</p>
              <p className="text-sm mt-1">New assignments will appear here</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeOrders.map((order) => {
                const hasProof = order.delivery_proofs && order.delivery_proofs.length > 0
                return (
                  <div key={order.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold">{order.order_number}</h3>
                          <Badge variant="secondary" className={statusColors[order.status]}>
                            {order.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{order.description}</p>
                        
                        <div className="grid gap-2 text-sm">
                          <div className="flex items-start gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                            <div>
                              <p className="text-muted-foreground">Pickup</p>
                              <p>{order.pickup_address}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <MapPin className="h-4 w-4 text-primary mt-0.5" />
                            <div>
                              <p className="text-muted-foreground">Delivery</p>
                              <p>{order.delivery_address}</p>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 mt-3 pt-3 border-t">
                          <div>
                            <p className="text-sm text-muted-foreground">Customer</p>
                            <p className="font-medium">{order.customer?.full_name || order.customer?.email}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Escrow Amount</p>
                            <p className="font-bold text-lg">${order.escrow_amount.toFixed(2)}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        {order.status === 'in_transit' && !hasProof && (
                          <Button
                            onClick={() => {
                              setSelectedOrder(order)
                              setProofDialogOpen(true)
                            }}
                          >
                            <Camera className="h-4 w-4 mr-2" />
                            Upload Proof
                          </Button>
                        )}
                        {hasProof && (
                          <Badge variant="secondary" className="bg-green-500/10 text-green-600">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Proof Submitted
                          </Badge>
                        )}
                        {order.status === 'delivered' && (
                          <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-600">
                            <Clock className="h-3 w-3 mr-1" />
                            Awaiting Confirmation
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Completed Deliveries */}
      {completedOrders.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Completed Deliveries</CardTitle>
            <CardDescription>Recent successful deliveries</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {completedOrders.slice(0, 5).map((order) => (
                <div key={order.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="font-medium">{order.order_number}</p>
                    <p className="text-sm text-muted-foreground">{order.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">+${order.escrow_amount.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.updated_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Submit Proof Dialog */}
      <Dialog open={proofDialogOpen} onOpenChange={setProofDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit Delivery Proof</DialogTitle>
            <DialogDescription>
              Upload proof that the package was delivered for order {selectedOrder?.order_number}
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
                    <SelectItem value="photo">Photo of Delivery</SelectItem>
                    <SelectItem value="signature">Customer Signature</SelectItem>
                    <SelectItem value="code">Confirmation Code</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="proof_url">Photo URL</FieldLabel>
                <Input 
                  id="proof_url" 
                  name="proof_url" 
                  placeholder="https://... or upload photo"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  In production, this would be a file upload
                </p>
              </Field>
              <Field>
                <FieldLabel htmlFor="confirmation_code">Confirmation Code (if given by customer)</FieldLabel>
                <Input 
                  id="confirmation_code" 
                  name="confirmation_code" 
                  placeholder="e.g., 1234"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="notes">Delivery Notes</FieldLabel>
                <Textarea 
                  id="notes" 
                  name="notes" 
                  placeholder="Left at door, handed to customer, etc."
                  rows={3}
                />
              </Field>
            </FieldGroup>
            {error && (
              <div className="mt-4 p-3 bg-destructive/10 text-destructive text-sm rounded-md">
                {error}
              </div>
            )}
            <div className="flex justify-end gap-2 mt-6">
              <Button type="button" variant="outline" onClick={() => setProofDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                <Upload className="h-4 w-4 mr-2" />
                {loading ? 'Submitting...' : 'Submit Proof'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
