export type UserRole = 'admin' | 'customer' | 'driver'

export type OrderStatus = 'pending' | 'locked' | 'in_transit' | 'delivered' | 'completed' | 'disputed' | 'refunded'

export type EscrowStatus = 'pending' | 'locked' | 'released' | 'disputed' | 'refunded'

export type DisputeStatus = 'open' | 'resolved_buyer' | 'resolved_seller' | 'closed'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  role: UserRole
  wallet_address: string | null
  wallet_balance: number
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  order_number: string
  customer_id: string
  driver_id: string | null
  description: string
  pickup_address: string
  delivery_address: string
  amount: number
  escrow_amount: number
  status: OrderStatus
  escrow_status: EscrowStatus
  blockchain_tx_hash: string | null
  created_at: string
  updated_at: string
  customer?: Profile
  driver?: Profile
}

export interface Transaction {
  id: string
  order_id: string
  from_user_id: string
  to_user_id: string | null
  amount: number
  transaction_type: 'escrow_lock' | 'escrow_release' | 'refund' | 'fee'
  blockchain_tx_hash: string | null
  status: 'pending' | 'confirmed' | 'failed'
  created_at: string
  order?: Order
  from_user?: Profile
  to_user?: Profile
}

export interface DeliveryProof {
  id: string
  order_id: string
  driver_id: string
  proof_type: 'photo' | 'signature' | 'code'
  proof_url: string | null
  confirmation_code: string | null
  notes: string | null
  submitted_at: string
  verified: boolean
  verified_at: string | null
  order?: Order
  driver?: Profile
}

export interface Dispute {
  id: string
  order_id: string
  raised_by: string
  reason: string
  evidence_url: string | null
  status: DisputeStatus
  resolution_notes: string | null
  resolved_by: string | null
  created_at: string
  resolved_at: string | null
  order?: Order
  raised_by_user?: Profile
  resolved_by_user?: Profile
}
