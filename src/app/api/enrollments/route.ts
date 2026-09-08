import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { decodeJwtPayload } from '@/lib/auth/jwt'
import { supabaseAnonKey, supabaseUrl } from '@/lib/supabase/rest'

/**
 * Who teaches whom.
 *
 * A student asks to join a teacher; the teacher admits or declines. Until the
 * row is `active` the student sees none of that teacher's lessons — the
 * `courses_select` policy reads this table, so the relation is what makes a
 * lesson visible rather than a filter the client is trusted to apply.
 *
 * Every rule here is also a row-level policy: a student can only insert their
 * own request, only a teacher can move a row to active, and both sides can
 * delete the link. This route shapes the request and returns a readable error;
 * Postgres is what enforces it.
 */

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

/** GET — every link this account is on, either side, with the other's name. */
export async function GET() {
  const { access, userId } = session()
  if (!access) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const res = await fetch(
    `${supabaseUrl()}/rest/v1/enrollments` +
      `?select=id,student_id,teacher_id,status,created_at,` +
      `student:profiles!enrollments_student_id_fkey(full_name,level,wilaya,avatar),` +
      `teacher:profiles!enrollments_teacher_id_fkey(full_name,specialty,wilaya,avatar)` +
      `&order=created_at.desc`,
    { headers: headers(access), cache: 'no-store' },
  )
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    return NextResponse.json({ error: text || res.statusText }, { status: 400 })
  }
  const rows = await res.json().catch(() => [])
  return NextResponse.json({
    enrollments: rows,
    asStudent: rows.filter((r: any) => r.student_id === userId),
    asTeacher: rows.filter((r: any) => r.teacher_id === userId),
  })
}

/** POST { teacherId } — a student asks to join a teacher. */
export async function POST(req: Request) {
  const { access, userId } = session()
  if (!access) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const teacherId = String(body?.teacherId ?? '').trim()
  if (!teacherId) return NextResponse.json({ error: 'Missing teacherId' }, { status: 400 })

  const res = await fetch(`${supabaseUrl()}/rest/v1/enrollments`, {
    method: 'POST',
    headers: { ...headers(access), Prefer: 'return=representation' },
    body: JSON.stringify({ student_id: userId, teacher_id: teacherId }),
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    // The unique pair constraint: asking twice is not an error worth showing.
    if (/duplicate key|enrollments_pair_key/i.test(text)) {
      return NextResponse.json({ ok: true, duplicate: true })
    }
    return NextResponse.json({ error: text || res.statusText }, { status: 400 })
  }

  const created = (await res.json().catch(() => []))?.[0] ?? null
  return NextResponse.json({ ok: true, enrollment: created })
}

/** PATCH { id, status } — the teacher admits or declines. */
export async function PATCH(req: Request) {
  const { access } = session()
  if (!access) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const id = String(body?.id ?? '').trim()
  const status = String(body?.status ?? '').trim()
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  if (status !== 'active' && status !== 'declined') {
    return NextResponse.json({ error: 'Status must be active or declined' }, { status: 400 })
  }

  const res = await fetch(
    `${supabaseUrl()}/rest/v1/enrollments?id=eq.${encodeURIComponent(id)}`,
    {
      // Ask for the row back: an update filtered away by RLS still answers
      // 200, so without this the caller is told it worked when it did not.
      method: 'PATCH',
      headers: { ...headers(access), Prefer: 'return=representation' },
      body: JSON.stringify({ status }),
    },
  )
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    return NextResponse.json({ error: text || res.statusText }, { status: 400 })
  }
  const rows = await res.json().catch(() => [])
  if (!Array.isArray(rows) || rows.length === 0) {
    return NextResponse.json({ error: 'Not found, or not yours to change' }, { status: 404 })
  }
  return NextResponse.json({ ok: true, enrollment: rows[0] })
}

/** DELETE { id } — a student withdraws, or a teacher removes someone. */
export async function DELETE(req: Request) {
  const { access } = session()
  if (!access) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const id = String(body?.id ?? '').trim()
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  const res = await fetch(
    `${supabaseUrl()}/rest/v1/enrollments?id=eq.${encodeURIComponent(id)}`,
    { method: 'DELETE', headers: { ...headers(access), Prefer: 'return=representation' } },
  )
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    return NextResponse.json({ error: text || res.statusText }, { status: 400 })
  }
  const rows = await res.json().catch(() => [])
  if (!Array.isArray(rows) || rows.length === 0) {
    return NextResponse.json({ error: 'Not found, or not yours to remove' }, { status: 404 })
  }
  return NextResponse.json({ ok: true })
}
