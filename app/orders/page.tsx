import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardLayout } from '@/components/dashboard-layout'
import { OrdersList } from '@/components/orders-list'

export default async function OrdersPage() {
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

  // Get user's orders with related data
  const { data: orders } = await supabase
    .from('orders')
    .select('*, customer:profiles!orders_customer_id_fkey(*), driver:profiles!orders_driver_id_fkey(*), delivery_proofs(*)')
    .or(`customer_id.eq.${user.id},driver_id.eq.${user.id}`)
    .order('created_at', { ascending: false })

  return (
    <DashboardLayout profile={profile}>
      <OrdersList orders={orders || []} userRole={profile.role} userId={user.id} />
    </DashboardLayout>
  )
}
