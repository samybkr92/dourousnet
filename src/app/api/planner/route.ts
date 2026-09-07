import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { decodeJwtPayload } from '@/lib/auth/jwt'
import { supabaseAnonKey, supabaseUrl } from '@/lib/supabase/rest'

/**
 * The student's weekly study plan.
 *
 * Slots are private to whoever made them; RLS scopes every row to auth.uid(),
 * so this route never filters by user itself.
 */

const TONES = ['violet', 'mint', 'pink', 'sky', 'amber', 'coral']

function session() {
  const access = cookies().get('dn_sb_access')?.value
  if (!access) return { access: null, userId: '' }
  return { access, userId: String(decodeJwtPayload(access)?.sub ?? '') }
}

function headers(access: string) {
  return {
    apikey: supabaseAnonKey(),
    Authorization: `Bearer ${access}`,
    'Content-Type': 'application/json',
  }
}

export async function GET() {
  const { access } = session()
  if (!access) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const res = await fetch(
    `${supabaseUrl()}/rest/v1/planner_slots?select=id,day,title,mins,tone&order=day.asc,created_at.asc`,
    { headers: headers(access), cache: 'no-store' },
  )
  const text = await res.text().catch(() => '')
  if (!res.ok) return NextResponse.json({ error: text || res.statusText }, { status: 400 })

  let slots: any[] = []
  try {
    slots = JSON.parse(text)
  } catch {}
  return NextResponse.json({ slots })
}

export async function POST(req: Request) {
  const { access, userId } = session()
  if (!access || !userId) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const title = String(body?.title ?? '').trim()
  const day = Number(body?.day)
  const mins = Number(body?.mins ?? 30)
  const tone = String(body?.tone ?? 'violet')

  // Checked here as well as in the table so a bad value comes back as a
  // sentence rather than a constraint violation.
  if (!title) return NextResponse.json({ error: 'Missing title' }, { status: 400 })
  if (title.length > 120) return NextResponse.json({ error: 'Title is too long' }, { status: 400 })
  if (!Number.isInteger(day) || day < 0 || day > 6) {
    return NextResponse.json({ error: 'day must be 0–6' }, { status: 400 })
  }
  if (!Number.isFinite(mins) || mins < 5 || mins > 600) {
    return NextResponse.json({ error: 'mins must be 5–600' }, { status: 400 })
  }
  if (!TONES.includes(tone)) return NextResponse.json({ error: 'Unknown tone' }, { status: 400 })

  const res = await fetch(`${supabaseUrl()}/rest/v1/planner_slots`, {
    method: 'POST',
    headers: { ...headers(access), Prefer: 'return=representation' },
    body: JSON.stringify({ user_id: userId, day, title, mins: Math.round(mins), tone }),
  })
  const text = await res.text().catch(() => '')
  if (!res.ok) return NextResponse.json({ error: text || res.statusText }, { status: 400 })

  let slot: any = null
  try {
    slot = JSON.parse(text)?.[0] ?? null
  } catch {}
  return NextResponse.json({ ok: true, slot })
}

export async function DELETE(req: Request) {
  const { access } = session()
  if (!access) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const id = String(body?.id ?? '').trim()
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  // As above: RLS hides other people's slots, and a DELETE matching no rows
  // still answers 200, so ask for the rows back to tell the two apart.
  const res = await fetch(`${supabaseUrl()}/rest/v1/planner_slots?id=eq.${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { ...headers(access), Prefer: 'return=representation' },
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    return NextResponse.json({ error: text || res.statusText }, { status: 400 })
  }
  const deleted = await res.json().catch(() => [])
  if (!Array.isArray(deleted) || deleted.length === 0) {
    return NextResponse.json({ error: 'Session not found, or not yours' }, { status: 404 })
  }
  return NextResponse.json({ ok: true })
}
