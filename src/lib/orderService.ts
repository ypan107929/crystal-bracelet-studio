import { supabase, isSupabaseConfigured } from './supabaseClient'

export type OrderPayload = {
  designId?: string | null
  beadIds?: string[]
  totalPrice: number
  customerName: string
  customerEmail: string
  wristSize: string
  note?: string
}

export type OrderRecord = OrderPayload & {
  id: string
  order_number: string
  created_at: string
  status: string
}

const LOCAL_ORDERS_KEY = 'crystal-bracelet-orders'

function saveLocalOrders(orders: OrderRecord[]) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders))
}

function getLocalOrders(): OrderRecord[] {
  if (typeof window === 'undefined') return []
  const raw = window.localStorage.getItem(LOCAL_ORDERS_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as OrderRecord[]
  } catch {
    return []
  }
}

function genOrderNumber() {
  return `ORD-${Date.now().toString().slice(-8)}`
}

export async function createOrder(payload: OrderPayload): Promise<OrderRecord> {
  const order_number = genOrderNumber()
  const created_at = new Date().toISOString()
  const record: OrderRecord = {
    id: order_number,
    order_number,
    created_at,
    status: 'new',
    ...payload,
  }

  if (!isSupabaseConfigured || !supabase) {
    const orders = getLocalOrders()
    saveLocalOrders([...orders, record])
    return record
  }

  const { data, error } = await supabase
    .from('orders')
    .insert([
      {
        order_number,
        design_id: payload.designId ?? null,
        bead_ids: payload.beadIds ?? [],
        total_price: payload.totalPrice,
        customer_name: payload.customerName,
        customer_email: payload.customerEmail,
        wrist_size: payload.wristSize,
        note: payload.note ?? null,
        status: 'new',
      },
    ])
    .select()
    .single()

  if (error || !data) {
    throw error ?? new Error('Failed to create order')
  }

  return data as OrderRecord
}
