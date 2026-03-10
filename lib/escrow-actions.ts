'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import crypto from 'crypto'

// Generate a mock blockchain transaction hash
function generateTxHash(): string {
  return '0x' + crypto.randomBytes(32).toString('hex')
}

// Generate order number
function generateOrderNumber(): string {
  return 'ESC-' + Date.now().toString(36).toUpperCase() + '-' + crypto.randomBytes(2).toString('hex').toUpperCase()
}

export async function createOrder(formData: FormData) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Unauthorized' }
  }

  const description = formData.get('description') as string
  const pickupAddress = formData.get('pickup_address') as string
  const deliveryAddress = formData.get('delivery_address') as string
  const amount = parseFloat(formData.get('amount') as string)

  if (!description || !pickupAddress || !deliveryAddress || isNaN(amount) || amount <= 0) {
    return { error: 'Invalid form data' }
  }

  // Check wallet balance
  const { data: profile } = await supabase
    .from('profiles')
    .select('wallet_balance')
    .eq('id', user.id)
    .single()

  if (!profile || profile.wallet_balance < amount) {
    return { error: 'Insufficient wallet balance' }
  }

  const orderNumber = generateOrderNumber()
  const txHash = generateTxHash()

  // Create order
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      order_number: orderNumber,
      customer_id: user.id,
      description,
      pickup_address: pickupAddress,
      delivery_address: deliveryAddress,
      amount,
      escrow_amount: amount,
      status: 'locked',
      escrow_status: 'locked',
      blockchain_tx_hash: txHash,
    })
    .select()
    .single()

  if (orderError) {
    return { error: orderError.message }
  }

  // Deduct from wallet and create transaction
  await supabase
    .from('profiles')
    .update({ wallet_balance: profile.wallet_balance - amount })
    .eq('id', user.id)

  await supabase
    .from('transactions')
    .insert({
      order_id: order.id,
      from_user_id: user.id,
      to_user_id: null, // Escrow
      amount,
      transaction_type: 'escrow_lock',
      blockchain_tx_hash: txHash,
      status: 'confirmed',
    })

  revalidatePath('/dashboard')
  revalidatePath('/orders')
  revalidatePath('/admin')
  
  return { success: true, order }
}

export async function assignDriver(orderId: string, driverId: string) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Unauthorized' }
  }

  // Check if admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    return { error: 'Only admins can assign drivers' }
  }

  const { error } = await supabase
    .from('orders')
    .update({ 
      driver_id: driverId,
      status: 'in_transit',
    })
    .eq('id', orderId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/admin')
  revalidatePath('/orders')
  return { success: true }
}

export async function submitDeliveryProof(formData: FormData) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Unauthorized' }
  }

  const orderId = formData.get('order_id') as string
  const proofType = formData.get('proof_type') as 'photo' | 'signature' | 'code'
  const proofUrl = formData.get('proof_url') as string
  const confirmationCode = formData.get('confirmation_code') as string
  const notes = formData.get('notes') as string

  // Verify order exists and user is assigned driver
  const { data: order } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .single()

  if (!order) {
    return { error: 'Order not found' }
  }

  // Check if user is the driver or admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (order.driver_id !== user.id && profile?.role !== 'admin') {
    return { error: 'Not authorized for this order' }
  }

  // Create delivery proof
  const { error } = await supabase
    .from('delivery_proofs')
    .insert({
      order_id: orderId,
      driver_id: order.driver_id || user.id,
      proof_type: proofType,
      proof_url: proofUrl || null,
      confirmation_code: confirmationCode || null,
      notes: notes || null,
    })

  if (error) {
    return { error: error.message }
  }

  // Update order status
  await supabase
    .from('orders')
    .update({ status: 'delivered' })
    .eq('id', orderId)

  revalidatePath('/driver')
  revalidatePath('/orders')
  revalidatePath('/admin')
  
  return { success: true }
}

export async function confirmDelivery(orderId: string) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Unauthorized' }
  }

  // Get order
  const { data: order } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .single()

  if (!order) {
    return { error: 'Order not found' }
  }

  // Check if user is customer or admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (order.customer_id !== user.id && profile?.role !== 'admin') {
    return { error: 'Not authorized to confirm this delivery' }
  }

  if (order.status !== 'delivered') {
    return { error: 'Order must be in delivered status to confirm' }
  }

  const txHash = generateTxHash()

  // Release escrow to driver
  if (order.driver_id) {
    const { data: driverProfile } = await supabase
      .from('profiles')
      .select('wallet_balance')
      .eq('id', order.driver_id)
      .single()

    if (driverProfile) {
      await supabase
        .from('profiles')
        .update({ wallet_balance: driverProfile.wallet_balance + order.escrow_amount })
        .eq('id', order.driver_id)
    }
  }

  // Update order
  await supabase
    .from('orders')
    .update({ 
      status: 'completed',
      escrow_status: 'released',
    })
    .eq('id', orderId)

  // Create release transaction
  await supabase
    .from('transactions')
    .insert({
      order_id: orderId,
      from_user_id: order.customer_id,
      to_user_id: order.driver_id,
      amount: order.escrow_amount,
      transaction_type: 'escrow_release',
      blockchain_tx_hash: txHash,
      status: 'confirmed',
    })

  // Mark proof as verified
  await supabase
    .from('delivery_proofs')
    .update({ verified: true, verified_at: new Date().toISOString() })
    .eq('order_id', orderId)

  revalidatePath('/dashboard')
  revalidatePath('/orders')
  revalidatePath('/admin')
  
  return { success: true }
}

export async function raiseDispute(formData: FormData) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Unauthorized' }
  }

  const orderId = formData.get('order_id') as string
  const reason = formData.get('reason') as string
  const evidenceUrl = formData.get('evidence_url') as string

  // Verify order
  const { data: order } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .single()

  if (!order) {
    return { error: 'Order not found' }
  }

  // Check if user is involved in the order
  if (order.customer_id !== user.id && order.driver_id !== user.id) {
    return { error: 'Not authorized to dispute this order' }
  }

  // Create dispute
  const { error } = await supabase
    .from('disputes')
    .insert({
      order_id: orderId,
      raised_by: user.id,
      reason,
      evidence_url: evidenceUrl || null,
      status: 'open',
    })

  if (error) {
    return { error: error.message }
  }

  // Update order status
  await supabase
    .from('orders')
    .update({ 
      status: 'disputed',
      escrow_status: 'disputed',
    })
    .eq('id', orderId)

  revalidatePath('/dashboard')
  revalidatePath('/orders')
  revalidatePath('/admin')
  
  return { success: true }
}

export async function resolveDispute(formData: FormData) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Unauthorized' }
  }

  // Check if admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    return { error: 'Only admins can resolve disputes' }
  }

  const disputeId = formData.get('dispute_id') as string
  const resolution = formData.get('resolution') as 'resolved_buyer' | 'resolved_seller'
  const notes = formData.get('notes') as string

  // Get dispute and order
  const { data: dispute } = await supabase
    .from('disputes')
    .select('*, order:orders(*)')
    .eq('id', disputeId)
    .single()

  if (!dispute || !dispute.order) {
    return { error: 'Dispute not found' }
  }

  const order = dispute.order as any
  const txHash = generateTxHash()

  if (resolution === 'resolved_buyer') {
    // Refund to customer
    const { data: customerProfile } = await supabase
      .from('profiles')
      .select('wallet_balance')
      .eq('id', order.customer_id)
      .single()

    if (customerProfile) {
      await supabase
        .from('profiles')
        .update({ wallet_balance: customerProfile.wallet_balance + order.escrow_amount })
        .eq('id', order.customer_id)
    }

    await supabase
      .from('orders')
      .update({ status: 'refunded', escrow_status: 'refunded' })
      .eq('id', order.id)

    await supabase
      .from('transactions')
      .insert({
        order_id: order.id,
        from_user_id: null, // From escrow
        to_user_id: order.customer_id,
        amount: order.escrow_amount,
        transaction_type: 'refund',
        blockchain_tx_hash: txHash,
        status: 'confirmed',
      })
  } else {
    // Release to seller/driver
    if (order.driver_id) {
      const { data: driverProfile } = await supabase
        .from('profiles')
        .select('wallet_balance')
        .eq('id', order.driver_id)
        .single()

      if (driverProfile) {
        await supabase
          .from('profiles')
          .update({ wallet_balance: driverProfile.wallet_balance + order.escrow_amount })
          .eq('id', order.driver_id)
      }
    }

    await supabase
      .from('orders')
      .update({ status: 'completed', escrow_status: 'released' })
      .eq('id', order.id)

    await supabase
      .from('transactions')
      .insert({
        order_id: order.id,
        from_user_id: order.customer_id,
        to_user_id: order.driver_id,
        amount: order.escrow_amount,
        transaction_type: 'escrow_release',
        blockchain_tx_hash: txHash,
        status: 'confirmed',
      })
  }

  // Update dispute
  await supabase
    .from('disputes')
    .update({
      status: resolution,
      resolution_notes: notes,
      resolved_by: user.id,
      resolved_at: new Date().toISOString(),
    })
    .eq('id', disputeId)

  revalidatePath('/admin')
  revalidatePath('/orders')
  
  return { success: true }
}

export async function addFundsToWallet(amount: number) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Unauthorized' }
  }

  if (amount <= 0) {
    return { error: 'Amount must be positive' }
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('wallet_balance')
    .eq('id', user.id)
    .single()

  if (!profile) {
    return { error: 'Profile not found' }
  }

  const { error } = await supabase
    .from('profiles')
    .update({ wallet_balance: profile.wallet_balance + amount })
    .eq('id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  revalidatePath('/wallet')
  
  return { success: true, newBalance: profile.wallet_balance + amount }
}
