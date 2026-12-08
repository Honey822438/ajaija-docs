// Integration test against the real Supabase project: proves RLS enforces sharing.
// Needs .env.local and the 3 seeded users. Run: npm test
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { loadEnv } from 'vite'

const env = loadEnv('development', process.cwd(), 'VITE_')
const PASSWORD = 'Demo-pass-123'

async function login(email: string): Promise<{ client: SupabaseClient; id: string }> {
  const client = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
    auth: { persistSession: false },
  })
  const { data, error } = await client.auth.signInWithPassword({ email, password: PASSWORD })
  if (error) throw error
  return { client, id: data.user.id }
}

const canRead = async (c: SupabaseClient, docId: string) =>
  !!(await c.from('documents').select('id').eq('id', docId).maybeSingle()).data

describe.skipIf(!env.VITE_SUPABASE_URL)('document access rules (RLS)', () => {
  let alice: Awaited<ReturnType<typeof login>>
  let bob: Awaited<ReturnType<typeof login>>
  let carol: Awaited<ReturnType<typeof login>>
  let docId = ''

  beforeAll(async () => {
    alice = await login('alice@ajaia-demo.test')
    bob = await login('bob@ajaia-demo.test')
    carol = await login('carol@ajaia-demo.test')
    const { data, error } = await alice.client
      .from('documents').insert({ owner_id: alice.id, title: 'RLS test doc' }).select('id').single()
    if (error) throw error
    docId = data.id
  })

  afterAll(async () => {
    if (docId) await alice.client.from('documents').delete().eq('id', docId)
  })

  it('Bob cannot read Alice’s doc before it is shared', async () => {
    expect(await canRead(bob.client, docId)).toBe(false)
  })

  it('Bob cannot share Alice’s doc with himself', async () => {
    const { error } = await bob.client.from('document_shares').insert({ document_id: docId, user_id: bob.id })
    expect(error).not.toBeNull()
  })

  it('after Alice shares, Bob can read and edit; Carol still cannot', async () => {
    const { error } = await alice.client.from('document_shares').insert({ document_id: docId, user_id: bob.id })
    expect(error).toBeNull()

    expect(await canRead(bob.client, docId)).toBe(true)
    const { data: updated } = await bob.client
      .from('documents').update({ title: 'Edited by Bob' }).eq('id', docId).select('title')
    expect(updated?.[0]?.title).toBe('Edited by Bob')

    expect(await canRead(carol.client, docId)).toBe(false)
  })

  it('Bob (editor) cannot take ownership or re-share', async () => {
    const { error: ownerErr } = await bob.client.from('documents').update({ owner_id: bob.id }).eq('id', docId)
    expect(ownerErr).not.toBeNull()
    const { error: shareErr } = await bob.client
      .from('document_shares').insert({ document_id: docId, user_id: carol.id })
    expect(shareErr).not.toBeNull()
  })

  it('after Alice removes the share, Bob loses access', async () => {
    await alice.client.from('document_shares').delete().eq('document_id', docId).eq('user_id', bob.id)
    expect(await canRead(bob.client, docId)).toBe(false)
  })
})
