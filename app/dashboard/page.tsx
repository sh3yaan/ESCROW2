import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardLayout } from '@/components/dashboard-layout'
import { DashboardContent } from '@/components/dashboard-content'

export default async function DashboardPage() {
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

  // Get user's orders
  const { data: orders } = await supabase
    .from('orders')
    .select('*')
    .eq('customer_id', user.id)
    .order('created_at', { ascending: false })
    .limit(5)

  // Get user's transactions
  const { data: transactions } = await supabase
    .from('transactions')
    .select('*, order:orders(*)')
    .or(`from_user_id.eq.${user.id},to_user_id.eq.${user.id}`)
    .order('created_at', { ascending: false })
    .limit(5)

  // Get stats
  const { count: totalOrders } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })
    .eq('customer_id', user.id)

  const { count: activeOrders } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })
    .eq('customer_id', user.id)
    .in('status', ['pending', 'locked', 'in_transit'])

  const { data: escrowData } = await supabase
    .from('orders')
    .select('escrow_amount')
    .eq('customer_id', user.id)
    .eq('escrow_status', 'locked')

  const totalInEscrow = escrowData?.reduce((acc, order) => acc + order.escrow_amount, 0) || 0

  return (
    <DashboardLayout profile={profile}>
      <DashboardContent 
        profile={profile}
        orders={orders || []}
        transactions={transactions || []}
        stats={{
          totalOrders: totalOrders || 0,
          activeOrders: activeOrders || 0,
          walletBalance: profile.wallet_balance,
          totalInEscrow,
        }}
      />
    </DashboardLayout>
  )
}
