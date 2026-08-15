import { generateId } from './generateId'
import { isSupabaseConfigured, supabase } from './supabaseClient'

export type DesignPayload = {
  title: string
  beadIds: (string | null)[]
  totalPrice: number
  beadCount: number
  estimatedLength: string
  tags?: string[]
  wristSize?: number
  beadSizeMm?: number
  slotCount?: number
  userId?: string
}

export type DesignRecord = DesignPayload & {
  id: string
  created_at: string
  share_token: string
  user_id?: string
}

// Map camelCase (JS) ↔ snake_case (Supabase columns)
function toSnakeCase(payload: DesignPayload) {
  return {
    title: payload.title,
    bead_ids: payload.beadIds,
    total_price: payload.totalPrice,
    bead_count: payload.beadCount,
    estimated_length: payload.estimatedLength,
    wrist_size: payload.wristSize,
    bead_size_mm: payload.beadSizeMm,
    slot_count: payload.slotCount,
    tags: payload.tags ?? [],
    user_id: payload.userId,
  }
}

function fromSnakeCase(row: any): DesignRecord {
  return {
    id: row.id,
    title: row.title,
    beadIds: row.bead_ids ?? row.beadIds ?? [],
    totalPrice: row.total_price ?? row.totalPrice ?? 0,
    beadCount: row.bead_count ?? row.beadCount ?? 0,
    estimatedLength: row.estimated_length ?? row.estimatedLength ?? '',
    wristSize: row.wrist_size ?? row.wristSize,
    beadSizeMm: row.bead_size_mm ?? row.beadSizeMm,
    slotCount: row.slot_count ?? row.slotCount,
    tags: row.tags ?? [],
    share_token: row.share_token,
    created_at: row.created_at,
    user_id: row.user_id ?? row.user_id ?? null,
  }
}

const LOCAL_STORAGE_KEY = 'crystal-bracelet-designs'

function getLocalDesigns(): DesignRecord[] {
  if (typeof window === 'undefined') return []
  const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as DesignRecord[]
  } catch {
    return []
  }
}

function saveLocalDesigns(designs: DesignRecord[]) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(designs))
}

function mergeDesigns(supabaseDesigns: DesignRecord[], localDesigns: DesignRecord[]): DesignRecord[] {
  const seen = new Set(supabaseDesigns.map((d) => d.id))
  const merged = [...supabaseDesigns]
  for (const d of localDesigns) {
    if (!seen.has(d.id)) {
      merged.push(d)
      seen.add(d.id)
    }
  }
  return merged
}

// ── Create ────────────────────────────────────────────────────
export async function createDesign(payload: DesignPayload): Promise<DesignRecord> {
  const share_token = generateId()
  const created_at = new Date().toISOString()
  const record: DesignRecord = {
    id: share_token,
    share_token,
    created_at,
    user_id: payload.userId,
    ...payload,
  }

  console.log('[createDesign] Saving design…', { title: payload.title, beadCount: payload.beadCount, userId: payload.userId })

  if (!isSupabaseConfigured || !supabase) {
    console.log('[createDesign] Supabase not configured — saving locally')
    const designs = getLocalDesigns()
    saveLocalDesigns([...designs, record])
    console.log('[createDesign] Saved locally, share_token:', share_token)
    return record
  }

  console.log('[createDesign] Connecting to Supabase…')
  const row = { ...toSnakeCase(payload), share_token }
  console.log('[createDesign] Insert request…', { share_token, beadCount: payload.beadCount, user_id: row.user_id })
  const { data, error } = await supabase
    .from('designs')
    .insert([row])
    .select()
    .single()

  if (error) {
    console.error('[createDesign] Supabase insert error:', error.message, error)
    throw error
  }
  if (!data) {
    console.error('[createDesign] Supabase returned no data')
    throw new Error('Supabase insert returned no data')
  }

  console.log('[createDesign] Insert response OK, id:', (data as any).id)
  console.log('[createDesign] Generated share_token:', share_token)
  return fromSnakeCase(data)
}

// ── Read by share token ──────────────────────────────────────
export async function getDesignByShareToken(shareToken: string): Promise<DesignRecord | null> {
  console.log('[getDesignByShareToken] Looking up:', shareToken)

  if (!isSupabaseConfigured || !supabase) {
    const designs = getLocalDesigns()
    const found = designs.find((d) => d.share_token === shareToken) ?? null
    console.log('[getDesignByShareToken] Local result:', found ? 'found' : 'not found')
    return found
  }

  try {
    const { data, error } = await supabase
      .from('designs')
      .select('*')
      .eq('share_token', shareToken)
      .single()

    if (error) {
      if ((error as any).code === 'PGRST116') {
        console.log('[getDesignByShareToken] Not found in Supabase')
        return null
      }
      console.error('[getDesignByShareToken] Supabase error:', error)
      throw error
    }

    console.log('[getDesignByShareToken] Found in Supabase')
    return fromSnakeCase(data)
  } catch (err) {
    console.error('[getDesignByShareToken] Error, falling back to localStorage:', err)
    const designs = getLocalDesigns()
    return designs.find((d) => d.share_token === shareToken) ?? null
  }
}

// ── List all (scoped to a user) ──────────────────────────────
export async function getAllDesigns(userId?: string): Promise<DesignRecord[]> {
  console.log('[getAllDesigns] Fetching designs…', userId ? `for user ${userId}` : '(no user)')

  if (!isSupabaseConfigured || !supabase) {
    const local = getLocalDesigns()
    const filtered = userId ? local.filter((d) => d.user_id === userId) : local
    return filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  }

  try {
    console.log('[getAllDesigns] Querying Supabase…')
    let query = supabase.from('designs').select('*').order('created_at', { ascending: false })
    if (userId) query = query.eq('user_id', userId)

    const { data, error } = await query

    if (error) {
      console.error('[getAllDesigns] Supabase error:', error.message, error)
      throw error
    }

    const supabaseDesigns = (data ?? []).map(fromSnakeCase)
    console.log('[getAllDesigns] Supabase returned:', supabaseDesigns.length, 'designs')

    return supabaseDesigns
  } catch (err) {
    console.error('[getAllDesigns] Error:', err)
    throw err
  }
}

// ── Update (scoped to a user) ────────────────────────────────
export async function updateDesign(
  id: string,
  updates: Partial<DesignPayload>,
  userId?: string,
): Promise<void> {
  console.log('[updateDesign] Updating design:', id, updates)

  if (!isSupabaseConfigured || !supabase) {
    const designs = getLocalDesigns()
    const idx = designs.findIndex((d) => d.id === id)
    if (idx !== -1) {
      designs[idx] = { ...designs[idx], ...updates }
      saveLocalDesigns(designs)
    }
    console.log('[updateDesign] Updated locally')
    return
  }

  try {
    const supabaseUpdates: Record<string, any> = {}
    if (updates.title !== undefined) supabaseUpdates.title = updates.title
    if (updates.beadIds !== undefined) supabaseUpdates.bead_ids = updates.beadIds
    if (updates.totalPrice !== undefined) supabaseUpdates.total_price = updates.totalPrice
    if (updates.beadCount !== undefined) supabaseUpdates.bead_count = updates.beadCount
    if (updates.estimatedLength !== undefined) supabaseUpdates.estimated_length = updates.estimatedLength
    if (updates.wristSize !== undefined) supabaseUpdates.wrist_size = updates.wristSize
    if (updates.beadSizeMm !== undefined) supabaseUpdates.bead_size_mm = updates.beadSizeMm
    if (updates.slotCount !== undefined) supabaseUpdates.slot_count = updates.slotCount

    let query = supabase.from('designs').update(supabaseUpdates).eq('id', id)
    if (userId) query = query.eq('user_id', userId)
    const { error } = await query
    if (error) {
      console.error('[updateDesign] Supabase error:', error.message)
      throw error
    }
    console.log('[updateDesign] Updated in Supabase')
  } catch (err) {
    console.error('[updateDesign] Error:', err)
    throw err
  }
}

// ── Delete (scoped to a user) ────────────────────────────────
export async function deleteDesign(id: string, userId?: string): Promise<void> {
  console.log('[deleteDesign] Deleting:', id)

  if (!isSupabaseConfigured || !supabase) {
    const designs = getLocalDesigns()
    saveLocalDesigns(designs.filter((d) => d.id !== id))
    console.log('[deleteDesign] Deleted locally')
    return
  }

  try {
    let query = supabase.from('designs').delete().eq('id', id)
    if (userId) query = query.eq('user_id', userId)
    const { error } = await query
    if (error) {
      console.error('[deleteDesign] Supabase error:', error.message)
      throw error
    }
    console.log('[deleteDesign] Deleted from Supabase')
  } catch (err) {
    console.error('[deleteDesign] Error:', err)
    throw err
  }
}
