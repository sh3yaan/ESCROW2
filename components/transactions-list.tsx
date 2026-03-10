'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeftRight,
  ArrowDownLeft,
  ArrowUpRight,
  Lock,
  Unlock,
  RotateCcw,
  ExternalLink,
} from 'lucide-react'
import type { Transaction, Order, Profile } from '@/lib/types'

interface TransactionsListProps {
  transactions: (Transaction & { order?: Order; from_user?: Profile; to_user?: Profile })[]
  userId: string
}

const typeConfig: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  escrow_lock: {
    label: 'Escrow Lock',
    icon: <Lock className="h-4 w-4" />,
    color: 'bg-blue-500/10 text-blue-600',
  },
  escrow_release: {
    label: 'Escrow Release',
    icon: <Unlock className="h-4 w-4" />,
    color: 'bg-green-500/10 text-green-600',
  },
  refund: {
    label: 'Refund',
    icon: <RotateCcw className="h-4 w-4" />,
    color: 'bg-yellow-500/10 text-yellow-600',
  },
  fee: {
    label: 'Fee',
    icon: <ArrowLeftRight className="h-4 w-4" />,
    color: 'bg-gray-500/10 text-gray-600',
  },
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/10 text-yellow-600',
  confirmed: 'bg-green-500/10 text-green-600',
  failed: 'bg-red-500/10 text-red-600',
}

export function TransactionsList({ transactions, userId }: TransactionsListProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Transactions</h1>
        <p className="text-muted-foreground">
          View your blockchain transaction history
        </p>
      </div>

      {/* Transactions List */}
      {transactions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <ArrowLeftRight className="h-16 w-16 text-muted-foreground/50 mb-4" />
            <h2 className="text-xl font-semibold mb-2">No transactions yet</h2>
            <p className="text-muted-foreground">
              Your blockchain transactions will appear here
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Transaction History</CardTitle>
            <CardDescription>
              All escrow locks, releases, and refunds recorded on the blockchain
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {transactions.map((tx) => {
                const config = typeConfig[tx.transaction_type]
                const isIncoming = tx.to_user_id === userId
                const isOutgoing = tx.from_user_id === userId
                
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {/* Direction Icon */}
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center ${config.color}`}>
                        {isIncoming ? (
                          <ArrowDownLeft className="h-5 w-5" />
                        ) : isOutgoing ? (
                          <ArrowUpRight className="h-5 w-5" />
                        ) : (
                          config.icon
                        )}
                      </div>

                      {/* Transaction Details */}
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{config.label}</p>
                          <Badge variant="secondary" className={statusColors[tx.status]}>
                            {tx.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          {tx.order?.order_number || 'Order'}
                          {' • '}
                          {new Date(tx.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                        {/* Blockchain Hash */}
                        {tx.blockchain_tx_hash && (
                          <div className="flex items-center gap-1 mt-1">
                            <span className="text-xs font-mono text-muted-foreground">
                              {tx.blockchain_tx_hash.slice(0, 16)}...{tx.blockchain_tx_hash.slice(-8)}
                            </span>
                            <ExternalLink className="h-3 w-3 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Amount */}
                    <div className="text-right">
                      <p className={`text-lg font-bold ${
                        isIncoming ? 'text-green-600' : 
                        isOutgoing ? 'text-foreground' : 
                        ''
                      }`}>
                        {isIncoming ? '+' : isOutgoing ? '-' : ''}${tx.amount.toFixed(2)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {isIncoming ? 'Received' : isOutgoing ? 'Sent' : 'Transfer'}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
