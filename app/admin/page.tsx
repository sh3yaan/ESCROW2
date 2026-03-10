import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardLayout } from '@/components/dashboard-layout'
import { AdminDashboard } from '@/components/admin-dashboard'

export default async function AdminPage() {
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

  if (!profile || profile.role !== 'admin') {
    redirect('/dashboard')
  }

  // Get all orders
  const { data: orders } = await supabase
    .from('orders')
    .select('*, customer:profiles!orders_customer_id_fkey(*), driver:profiles!orders_driver_id_fkey(*)')
    .order('created_at', { ascending: false })

  // Get all drivers
  const { data: drivers } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'driver')

  // Get open disputes
  const { data: disputes } = await supabase
    .from('disputes')
    .select('*, order:orders(*), raised_by_user:profiles!disputes_raised_by_fkey(*)')
    .eq('status', 'open')
    .order('created_at', { ascending: false })

  // Get stats
  const { count: totalOrders } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })

  const { count: activeOrders } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })
    .in('status', ['pending', 'locked', 'in_transit', 'delivered'])

  const { count: openDisputes } = await supabase
    .from('disputes')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'open')

  const { data: escrowData } = await supabase
    .from('orders')
    .select('escrow_amount')
    .eq('escrow_status', 'locked')

  const totalInEscrow = escrowData?.reduce((acc, order) => acc + order.escrow_amount, 0) || 0

  return (
    <DashboardLayout profile={profile}>
      <AdminDashboard
        orders={orders || []}
        drivers={drivers || []}
        disputes={disputes || []}
        stats={{
          totalOrders: totalOrders || 0,
          activeOrders: activeOrders || 0,
          openDisputes: openDisputes || 0,
          totalInEscrow,
        }}
      />
    </DashboardLayout>
  )
}
