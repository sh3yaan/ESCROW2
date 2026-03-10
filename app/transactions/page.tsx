import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardLayout } from '@/components/dashboard-layout'
import { TransactionsList } from '@/components/transactions-list'

export default async function TransactionsPage() {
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

  // Get transactions based on role
  let query = supabase
    .from('transactions')
    .select('*, order:orders(*), from_user:profiles!transactions_from_user_id_fkey(*), to_user:profiles!transactions_to_user_id_fkey(*)')
    .order('created_at', { ascending: false })

  if (profile.role !== 'admin') {
    query = query.or(`from_user_id.eq.${user.id},to_user_id.eq.${user.id}`)
  }

  const { data: transactions } = await query

  return (
    <DashboardLayout profile={profile}>
      <TransactionsList transactions={transactions || []} userId={user.id} />
    </DashboardLayout>
  )
}
