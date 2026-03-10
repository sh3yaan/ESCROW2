'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Field, FieldLabel } from '@/components/ui/field'
import {
  Wallet,
  Lock,
  Plus,
  ArrowLeftRight,
  Copy,
  CheckCircle2,
} from 'lucide-react'
import { addFundsToWallet } from '@/lib/escrow-actions'
import type { Profile, Transaction } from '@/lib/types'

interface WalletContentProps {
  profile: Profile
  totalLocked: number
  recentTransactions: Transaction[]
}

export function WalletContent({ profile, totalLocked, recentTransactions }: WalletContentProps) {
  const [addFundsOpen, setAddFundsOpen] = useState(false)
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleAddFunds = async () => {
    setLoading(true)
    const result = await addFundsToWallet(parseFloat(amount))
    if (result.error) {
      alert(result.error)
    } else {
      setAddFundsOpen(false)
      setAmount('')
    }
    setLoading(false)
  }

  const copyWalletAddress = () => {
    navigator.clipboard.writeText(profile.wallet_address || profile.id)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Mock wallet address if not set
  const walletAddress = profile.wallet_address || `0x${profile.id.replace(/-/g, '').slice(0, 40)}`

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Wallet</h1>
        <p className="text-muted-foreground">
          Manage your funds and view your wallet details
        </p>
      </div>

      {/* Wallet Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Available Balance */}
        <Card className="bg-primary text-primary-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium opacity-90">Available Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Wallet className="h-8 w-8" />
              <span className="text-3xl font-bold">${profile.wallet_balance.toFixed(2)}</span>
            </div>
            <Dialog open={addFundsOpen} onOpenChange={setAddFundsOpen}>
              <DialogTrigger asChild>
                <Button variant="secondary" className="w-full mt-4">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Funds
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Funds to Wallet</DialogTitle>
                  <DialogDescription>
                    Add funds to your wallet for escrow transactions (Demo mode - no real payment)
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <Field>
                    <FieldLabel htmlFor="amount">Amount ($)</FieldLabel>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="100.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </Field>
                  <div className="flex gap-2">
                    {[50, 100, 250, 500].map((preset) => (
                      <Button
                        key={preset}
                        variant="outline"
                        size="sm"
                        onClick={() => setAmount(preset.toString())}
                      >
                        ${preset}
                      </Button>
                    ))}
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={() => setAddFundsOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddFunds} disabled={loading || !amount}>
                      {loading ? 'Adding...' : 'Add Funds'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        {/* Locked in Escrow */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Locked in Escrow</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Lock className="h-8 w-8 text-primary" />
              <span className="text-3xl font-bold">${totalLocked.toFixed(2)}</span>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Funds locked in active orders
            </p>
          </CardContent>
        </Card>

        {/* Total Value */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <ArrowLeftRight className="h-8 w-8 text-primary" />
              <span className="text-3xl font-bold">${(profile.wallet_balance + totalLocked).toFixed(2)}</span>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Available + Escrow
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Wallet Address */}
      <Card>
        <CardHeader>
          <CardTitle>Wallet Address</CardTitle>
          <CardDescription>Your blockchain wallet address for receiving funds</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
            <code className="flex-1 text-sm font-mono truncate">
              {walletAddress}
            </code>
            <Button variant="ghost" size="icon" onClick={copyWalletAddress}>
              {copied ? (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Your latest wallet transactions</CardDescription>
        </CardHeader>
        <CardContent>
          {recentTransactions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <ArrowLeftRight className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No recent transactions</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentTransactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="font-medium capitalize">{tx.transaction_type.replace('_', ' ')}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(tx.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <p className={`font-semibold ${
                    tx.transaction_type === 'escrow_release' || tx.transaction_type === 'refund' 
                      ? 'text-green-600' 
                      : ''
                  }`}>
                    {tx.transaction_type === 'escrow_lock' ? '-' : '+'}${tx.amount.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
