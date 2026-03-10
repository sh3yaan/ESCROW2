'use client'

import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Package,
  ArrowLeftRight,
  Wallet,
  TrendingUp,
  Plus,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Lock,
} from 'lucide-react'
import type { Profile, Order, Transaction } from '@/lib/types'

interface DashboardContentProps {
  profile: Profile
  orders: Order[]
  transactions: Transaction[]
  stats: {
    totalOrders: number
    activeOrders: number
    walletBalance: number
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

const statusIcons: Record<string, React.ReactNode> = {
  pending: <Clock className="h-3 w-3" />,
  locked: <Lock className="h-3 w-3" />,
  in_transit: <Package className="h-3 w-3" />,
  delivered: <CheckCircle2 className="h-3 w-3" />,
  completed: <CheckCircle2 className="h-3 w-3" />,
  disputed: <AlertCircle className="h-3 w-3" />,
  refunded: <ArrowLeftRight className="h-3 w-3" />,
}

export function DashboardContent({ profile, orders, transactions, stats }: DashboardContentProps) {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome back, {profile.full_name?.split(' ')[0] || 'User'}
          </h1>
          <p className="text-muted-foreground">
            {"Here's what's happening with your escrow transactions"}
          </p>
        </div>
        <Button asChild>
          <Link href="/orders/new">
            <Plus className="mr-2 h-4 w-4" />
            New Order
          </Link>
        </Button>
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
            <p className="text-xs text-muted-foreground mt-1">
              {stats.activeOrders} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Orders</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeOrders}</div>
            <p className="text-xs text-muted-foreground mt-1">
              In progress
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Wallet Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.walletBalance.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Available funds
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">In Escrow</CardTitle>
            <Lock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalInEscrow.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Locked funds
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Escrow Flow Visualization */}
      <Card>
        <CardHeader>
          <CardTitle>How EscrowChain Works</CardTitle>
          <CardDescription>Secure, transparent blockchain-powered escrow</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 py-4">
            <div className="flex flex-col items-center text-center p-4 flex-1">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                <span className="text-lg font-bold text-primary">1</span>
              </div>
              <h3 className="font-semibold">Create Order</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Customer creates an order and funds are locked in escrow
              </p>
            </div>
            <ArrowRight className="h-6 w-6 text-muted-foreground hidden md:block" />
            <div className="flex flex-col items-center text-center p-4 flex-1">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                <span className="text-lg font-bold text-primary">2</span>
              </div>
              <h3 className="font-semibold">Delivery</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Driver picks up and delivers the package
              </p>
            </div>
            <ArrowRight className="h-6 w-6 text-muted-foreground hidden md:block" />
            <div className="flex flex-col items-center text-center p-4 flex-1">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                <span className="text-lg font-bold text-primary">3</span>
              </div>
              <h3 className="font-semibold">Proof Upload</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Driver uploads delivery proof (photo/signature)
              </p>
            </div>
            <ArrowRight className="h-6 w-6 text-muted-foreground hidden md:block" />
            <div className="flex flex-col items-center text-center p-4 flex-1">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                <span className="text-lg font-bold text-primary">4</span>
              </div>
              <h3 className="font-semibold">Release Funds</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Customer confirms and funds are released to driver
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>Your latest escrow transactions</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/orders">
                View all
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No orders yet</p>
                <Button asChild className="mt-4" variant="outline">
                  <Link href="/orders/new">Create your first order</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Package className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{order.order_number}</p>
                        <p className="text-sm text-muted-foreground truncate max-w-[150px]">
                          {order.description}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${order.escrow_amount.toFixed(2)}</p>
                      <Badge variant="secondary" className={statusColors[order.status]}>
                        {statusIcons[order.status]}
                        <span className="ml-1 capitalize">{order.status.replace('_', ' ')}</span>
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Blockchain transaction history</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/transactions">
                View all
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <ArrowLeftRight className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No transactions yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {transactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                        tx.transaction_type === 'escrow_lock' ? 'bg-blue-500/10' :
                        tx.transaction_type === 'escrow_release' ? 'bg-green-500/10' :
                        tx.transaction_type === 'refund' ? 'bg-yellow-500/10' : 'bg-gray-500/10'
                      }`}>
                        <ArrowLeftRight className={`h-5 w-5 ${
                          tx.transaction_type === 'escrow_lock' ? 'text-blue-600' :
                          tx.transaction_type === 'escrow_release' ? 'text-green-600' :
                          tx.transaction_type === 'refund' ? 'text-yellow-600' : 'text-gray-600'
                        }`} />
                      </div>
                      <div>
                        <p className="font-medium capitalize">{tx.transaction_type.replace('_', ' ')}</p>
                        <p className="text-sm text-muted-foreground">
                          {tx.blockchain_tx_hash?.slice(0, 10)}...
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-semibold ${
                        tx.transaction_type === 'escrow_release' ? 'text-green-600' :
                        tx.transaction_type === 'refund' ? 'text-yellow-600' : ''
                      }`}>
                        {tx.transaction_type === 'escrow_release' ? '+' : '-'}${tx.amount.toFixed(2)}
                      </p>
                      <Badge variant="secondary" className={
                        tx.status === 'confirmed' ? 'bg-green-500/10 text-green-600' :
                        tx.status === 'pending' ? 'bg-yellow-500/10 text-yellow-600' :
                        'bg-red-500/10 text-red-600'
                      }>
                        {tx.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
