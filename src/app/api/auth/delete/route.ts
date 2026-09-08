import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { decodeJwtPayload } from '@/lib/auth/jwt'
import { supabaseUrl, supabaseAnonKey } from '@/lib/supabase/rest'

const BUCKET = 'interaction-files'

/**
 * List every object under one storage prefix.
 *
 * The list endpoint is not recursive and pages at 100, so this walks the tree:
 * entries with an `id` are files, entries without one are folders. A user's
 * files sit at <userId>/courses/<courseId>/<name> and <userId>/<id>/<name>,
 * so the walk is two levels deep in practice.
 */
async function listAll(access: string, prefix: string): Promise<string[]> {
  const headers = {
    apikey: supabaseAnonKey(),
    Authorization: `Bearer ${access}`,
    'Content-Type': 'application/json',
  }
  const found: string[] = []
  const queue = [prefix]

  while (queue.length) {
    const dir = queue.shift() as string
    for (let offset = 0; ; offset += 100) {
      const res = await fetch(`${supabaseUrl()}/storage/v1/object/list/${BUCKET}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ prefix: dir, limit: 100, offset }),
      })
      if (!res.ok) return found
      const rows = (await res.json().catch(() => [])) as { name: string; id: string | null }[]
      if (!Array.isArray(rows) || rows.length === 0) break
      for (const r of rows) {
        const path = dir ? `${dir}/${r.name}` : r.name
        if (r.id) found.push(path)
        else queue.push(path)
      }
      if (rows.length < 100) break
    }
  }
  return found
}

export async function POST() {
  const access = cookies().get('dn_sb_access')?.value
  if (!access) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const userId = String(decodeJwtPayload(access)?.sub ?? '')
  if (!userId) return NextResponse.json({ error: 'Invalid session' }, { status: 401 })

  // Files first, and through the storage API rather than SQL: Postgres refuses
  // a direct delete from storage.objects on Supabase, because the rows and the
  // files behind them are only kept in step by this endpoint. Doing it after
  // the rows were gone would leave the uploads orphaned in the bucket under an
  // id that no longer exists. Best effort — a storage failure must not stop a
  // user deleting their account, which is the part they actually asked for.
  try {
    const paths = await listAll(access, userId)
    if (paths.length) {
      await fetch(`${supabaseUrl()}/storage/v1/object/${BUCKET}`, {
        method: 'DELETE',
        headers: {
          apikey: supabaseAnonKey(),
          Authorization: `Bearer ${access}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prefixes: paths }),
      })
    }
  } catch {
    // fall through to the row deletion
  }

  const res = await fetch(`${supabaseUrl()}/rest/v1/rpc/delete_user`, {
    method: 'POST',
    headers: {
      apikey: supabaseAnonKey(),
      Authorization: `Bearer ${access}`,
      'Content-Type': 'application/json',
    },
  })

  if (!res.ok) {
    const error = await res.text()
    return NextResponse.json({ error: 'Failed to delete account: ' + error }, { status: res.status })
  }

  cookies().delete('dn_sb_access')
  cookies().delete('dn_sb_refresh')

  return NextResponse.json({ ok: true })
}
