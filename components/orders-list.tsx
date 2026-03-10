'use client'

import { useState } from 'react'
import Link from 'next/link'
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
import { Field, FieldLabel, FieldGroup } from '@/components/ui/field'
import {
  Package,
  Plus,
  MapPin,
  User,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Lock,
  Truck,
} from 'lucide-react'
import { createOrder, confirmDelivery, raiseDispute } from '@/lib/escrow-actions'
import type { Order, Profile, DeliveryProof, UserRole } from '@/lib/types'

interface OrdersListProps {
  orders: (Order & { customer?: Profile; driver?: Profile; delivery_proofs?: DeliveryProof[] })[]
  userRole: UserRole
  userId: string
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

const statusIcons: Record<string, React.ReactNode> = {
  pending: <Clock className="h-4 w-4" />,
  locked: <Lock className="h-4 w-4" />,
  in_transit: <Truck className="h-4 w-4" />,
  delivered: <CheckCircle2 className="h-4 w-4" />,
  completed: <CheckCircle2 className="h-4 w-4" />,
  disputed: <AlertTriangle className="h-4 w-4" />,
  refunded: <ArrowRight className="h-4 w-4" />,
}

export function OrdersList({ orders, userRole, userId }: OrdersListProps) {
  const [createOrderOpen, setCreateOrderOpen] = useState(false)
  const [disputeOpen, setDisputeOpen] = useState(false)
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)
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

  const handleConfirmDelivery = async (orderId: string) => {
    setLoading(true)
    const result = await confirmDelivery(orderId)
    if (result.error) {
      alert(result.error)
    }
    setLoading(false)
  }

  const handleRaiseDispute = async (formData: FormData) => {
    setLoading(true)
    setError(null)
    const result = await raiseDispute(formData)
    if (result.error) {
      setError(result.error)
    } else {
      setDisputeOpen(false)
      setSelectedOrderId(null)
    }
    setLoading(false)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
          <p className="text-muted-foreground">
            Manage your escrow orders and track deliveries
          </p>
        </div>
        {userRole === 'customer' && (
          <Dialog open={createOrderOpen} onOpenChange={setCreateOrderOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Order
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Order</DialogTitle>
                <DialogDescription>
                  Create an escrow order and lock funds for secure delivery
                </DialogDescription>
              </DialogHeader>
              <form action={handleCreateOrder}>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="description">Package Description</FieldLabel>
                    <Input id="description" name="description" placeholder="Electronics, Documents, etc." required />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="pickup_address">Pickup Address</FieldLabel>
                    <Input id="pickup_address" name="pickup_address" placeholder="123 Main St, City" required />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="delivery_address">Delivery Address</FieldLabel>
                    <Input id="delivery_address" name="delivery_address" placeholder="456 Oak Ave, City" required />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="amount">Escrow Amount ($)</FieldLabel>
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
                    {loading ? 'Creating...' : 'Create & Lock Funds'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Orders Grid */}
      {orders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Package className="h-16 w-16 text-muted-foreground/50 mb-4" />
            <h2 className="text-xl font-semibold mb-2">No orders yet</h2>
            <p className="text-muted-foreground mb-6">
              {userRole === 'customer' 
                ? 'Create your first escrow order to get started'
                : 'Orders assigned to you will appear here'}
            </p>
            {userRole === 'customer' && (
              <Button onClick={() => setCreateOrderOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Order
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {orders.map((order) => (
            <Card key={order.id} className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{order.order_number}</CardTitle>
                    <CardDescription className="mt-1">{order.description}</CardDescription>
                  </div>
                  <Badge variant="secondary" className={statusColors[order.status]}>
                    {statusIcons[order.status]}
                    <span className="ml-1 capitalize">{order.status.replace('_', ' ')}</span>
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                {/* Addresses */}
                <div className="space-y-2">
                  <div className="flex items-start gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-muted-foreground">Pickup</p>
                      <p>{order.pickup_address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-primary mt-0.5" />
                    <div>
                      <p className="text-muted-foreground">Delivery</p>
                      <p>{order.delivery_address}</p>
                    </div>
                  </div>
                </div>

                {/* People */}
                <div className="flex items-center gap-4 text-sm">
                  {order.customer && (
                    <div className="flex items-center gap-1.5">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span>{order.customer.full_name || 'Customer'}</span>
                    </div>
                  )}
                  {order.driver && (
                    <div className="flex items-center gap-1.5">
                      <Truck className="h-4 w-4 text-muted-foreground" />
                      <span>{order.driver.full_name || 'Driver'}</span>
                    </div>
                  )}
                </div>

                {/* Amount */}
                <div className="flex items-center justify-between pt-2 border-t">
                  <span className="text-sm text-muted-foreground">Escrow Amount</span>
                  <span className="text-lg font-bold">${order.escrow_amount.toFixed(2)}</span>
                </div>

                {/* Blockchain hash */}
                {order.blockchain_tx_hash && (
                  <div className="text-xs text-muted-foreground font-mono bg-muted/50 p-2 rounded">
                    TX: {order.blockchain_tx_hash.slice(0, 20)}...
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  {order.status === 'delivered' && order.customer_id === userId && (
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => handleConfirmDelivery(order.id)}
                      disabled={loading}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-1" />
                      Confirm Delivery
                    </Button>
                  )}
                  {['in_transit', 'delivered'].includes(order.status) && !['disputed'].includes(order.status) && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setSelectedOrderId(order.id)
                        setDisputeOpen(true)
                      }}
                    >
                      <AlertTriangle className="h-4 w-4 mr-1" />
                      Dispute
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Dispute Dialog */}
      <Dialog open={disputeOpen} onOpenChange={setDisputeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Raise Dispute</DialogTitle>
            <DialogDescription>
              Describe the issue with your order. An admin will review your dispute.
            </DialogDescription>
          </DialogHeader>
          <form action={handleRaiseDispute}>
            <input type="hidden" name="order_id" value={selectedOrderId || ''} />
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="reason">Reason for Dispute</FieldLabel>
                <Textarea
                  id="reason"
                  name="reason"
                  placeholder="Describe the issue..."
                  required
                  rows={4}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="evidence_url">Evidence URL (optional)</FieldLabel>
                <Input id="evidence_url" name="evidence_url" placeholder="https://..." />
              </Field>
            </FieldGroup>
            {error && (
              <div className="mt-4 p-3 bg-destructive/10 text-destructive text-sm rounded-md">
                {error}
              </div>
            )}
            <div className="flex justify-end gap-2 mt-6">
              <Button type="button" variant="outline" onClick={() => setDisputeOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="destructive" disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Dispute'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
