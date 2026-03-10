import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardLayout } from '@/components/dashboard-layout'
import { DriverDashboard } from '@/components/driver-dashboard'

export default async function DriverPage() {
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

  // Get driver's assigned orders
  const { data: orders } = await supabase
    .from('orders')
    .select('*, customer:profiles!orders_customer_id_fkey(*), delivery_proofs(*)')
    .eq('driver_id', user.id)
    .order('created_at', { ascending: false })

  // Get stats
  const { count: activeDeliveries } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })
    .eq('driver_id', user.id)
    .in('status', ['in_transit', 'delivered'])

  const { count: completedDeliveries } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })
    .eq('driver_id', user.id)
    .eq('status', 'completed')

  const { data: earningsData } = await supabase
    .from('transactions')
    .select('amount')
    .eq('to_user_id', user.id)
    .eq('transaction_type', 'escrow_release')
    .eq('status', 'confirmed')

  const totalEarnings = earningsData?.reduce((acc, tx) => acc + tx.amount, 0) || 0

  return (
    <DashboardLayout profile={profile}>
      <DriverDashboard
        profile={profile}
        orders={orders || []}
        stats={{
          activeDeliveries: activeDeliveries || 0,
          completedDeliveries: completedDeliveries || 0,
          totalEarnings,
          walletBalance: profile.wallet_balance,
        }}
      />
    </DashboardLayout>
  )
}
