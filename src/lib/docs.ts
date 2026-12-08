import { supabase } from './supabase'

// All database calls live here so pages stay simple.

export type DocSummary = {
  id: string
  title: string
  updated_at: string
  owner_id: string
  owner: { email: string } | null
}

const SUMMARY_FIELDS = 'id, title, updated_at, owner_id, owner:profiles!documents_owner_id_fkey(email)'

/** Returns an error message, or null if the title is valid. */
export function validateTitle(title: string): string | null {
  const t = title.trim()
  if (t.length === 0) return 'Title cannot be empty.'
  if (t.length > 200) return 'Title must be 200 characters or fewer.'
  return null
}

async function currentUserId(): Promise<string> {
  const { data } = await supabase.auth.getUser()
  if (!data.user) throw new Error('You are not logged in.')
  return data.user.id
}

/** RLS already limits rows to docs I own or that are shared with me; we split them here. */
export async function listDocs(): Promise<{ mine: DocSummary[]; shared: DocSummary[] }> {
  const me = await currentUserId()
  const { data, error } = await supabase
    .from('documents')
    .select(SUMMARY_FIELDS)
    .order('updated_at', { ascending: false })
  if (error) throw error
  const docs = (data ?? []) as unknown as DocSummary[]
  return {
    mine: docs.filter((d) => d.owner_id === me),
    shared: docs.filter((d) => d.owner_id !== me),
  }
}

export async function createDoc(title = 'Untitled document', content?: object): Promise<string> {
  const me = await currentUserId()
  const row: Record<string, unknown> = { owner_id: me, title: title.trim() }
  if (content) row.content = content
  const { data, error } = await supabase.from('documents').insert(row).select('id').single()
  if (error) throw error
  return data.id
}

export async function renameDoc(id: string, title: string): Promise<void> {
  const problem = validateTitle(title)
  if (problem) throw new Error(problem)
  const { error } = await supabase.from('documents').update({ title: title.trim() }).eq('id', id)
  if (error) throw error
}

export type FullDoc = DocSummary & { content: object }

/** Returns null when the doc doesn't exist OR the user has no access (RLS hides it). */
export async function getDoc(id: string): Promise<FullDoc | null> {
  const { data, error } = await supabase
    .from('documents')
    .select(`${SUMMARY_FIELDS}, content`)
    .eq('id', id)
    .maybeSingle()
  if (error?.code === '22P02') return null // malformed id in the URL: treat like "not found"
  if (error) throw error
  return data as unknown as FullDoc | null
}

export async function saveContent(id: string, content: object): Promise<void> {
  const { error } = await supabase.from('documents').update({ content }).eq('id', id)
  if (error) throw error
}

// ---------- Sharing ----------

export type Share = { user_id: string; email: string }

export async function listShares(docId: string): Promise<Share[]> {
  const { data, error } = await supabase
    .from('document_shares')
    .select('user_id, user:profiles!document_shares_user_id_fkey(email)')
    .eq('document_id', docId)
  if (error) throw error
  const rows = (data ?? []) as unknown as { user_id: string; user: { email: string } | null }[]
  return rows.map((r) => ({ user_id: r.user_id, email: r.user?.email ?? '' }))
}

/** Share by email. Friendly errors for: empty, yourself, unknown user, already shared. */
export async function shareDoc(docId: string, email: string): Promise<void> {
  const clean = email.trim().toLowerCase()
  if (!clean) throw new Error('Enter an email address.')
  const { data: me } = await supabase.auth.getUser()
  if (me.user?.email?.toLowerCase() === clean) throw new Error("You can't share a document with yourself.")

  const { data: profile, error: findError } = await supabase
    .from('profiles').select('id').ilike('email', clean).maybeSingle()
  if (findError) throw findError
  if (!profile) throw new Error(`No user found with email ${clean}.`)

  const { error } = await supabase
    .from('document_shares')
    .insert({ document_id: docId, user_id: profile.id, role: 'editor' })
  if (error?.code === '23505') throw new Error('Already shared with this user.')
  if (error) throw error
}

export async function unshareDoc(docId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('document_shares').delete().eq('document_id', docId).eq('user_id', userId)
  if (error) throw error
}
