import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardLayout } from '@/components/dashboard-layout'
import { WalletContent } from '@/components/wallet-content'

export default async function WalletPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) {
    redirect('/auth/login')
  }

  // Get escrow totals
  const { data: lockedOrders } = await supabase
    .from('orders')
    .select('escrow_amount')
    .eq('customer_id', user.id)
    .eq('escrow_status', 'locked')

  const totalLocked = lockedOrders?.reduce((acc, order) => acc + order.escrow_amount, 0) || 0

  // Get recent transactions
  const { data: transactions } = await supabase
    .from('transactions')
    .select('*')
    .or(`from_user_id.eq.${user.id},to_user_id.eq.${user.id}`)
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <DashboardLayout profile={profile}>
      <WalletContent 
        profile={profile} 
        totalLocked={totalLocked}
        recentTransactions={transactions || []}
      />
    </DashboardLayout>
  )
}
