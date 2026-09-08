import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { decodeJwtPayload } from '@/lib/auth/jwt'
import { supabaseAnonKey, supabaseUrl } from '@/lib/supabase/rest'
import { isTeacher, teacherOnlyMessage } from '@/lib/auth/role'

export async function GET(req: Request) {
  const access = cookies().get('dn_sb_access')?.value
  if (!access) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const url = new URL(req.url)
  const teacherId = (url.searchParams.get('teacherId') ?? '').trim()
  const mine = (url.searchParams.get('mine') ?? '').trim() === '1'

  const payload = decodeJwtPayload(access)
  const userId = String(payload?.sub ?? '')

  let query = `${supabaseUrl()}/rest/v1/courses?select=id,title,subject,description,created_at,teacher_id&order=created_at.desc`
  if (mine && userId) {
    query += `&teacher_id=eq.${encodeURIComponent(userId)}`
  } else if (teacherId) {
    query += `&teacher_id=eq.${encodeURIComponent(teacherId)}`
  }

  const res = await fetch(query, {
    headers: {
      apikey: supabaseAnonKey(),
      Authorization: `Bearer ${access}`,
    },
  })

  const text = await res.text().catch(() => '')
  if (!res.ok) return NextResponse.json({ error: text || res.statusText }, { status: 400 })

  let courses: any[] = []
  try {
    courses = JSON.parse(text)
  } catch {}

  return NextResponse.json({ courses })
}

export async function POST(req: Request) {
  const access = cookies().get('dn_sb_access')?.value
  if (!access) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const payload = decodeJwtPayload(access)
  const userId = String(payload?.sub ?? '')
  if (!userId) return NextResponse.json({ error: 'Invalid session' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const title = String(body?.title ?? '').trim()
  const subject = String(body?.subject ?? '').trim()
  const description = String(body?.description ?? '').trim()

  if (!title || !subject) return NextResponse.json({ error: 'Missing title or subject' }, { status: 400 })

  // Publishing is a teacher's action. This used to check only that you were
  // signed in and then write your own id into teacher_id, so any student could
  // create a lesson and own it. The `courses_insert_own` policy is the real
  // gate now; this turns its refusal into a sentence rather than a raw
  // row-level-security error.
  if (!(await isTeacher(access, userId))) {
    return NextResponse.json(
      { error: teacherOnlyMessage(String(body?.lang ?? 'fr')) },
      { status: 403 },
    )
  }

  const res = await fetch(`${supabaseUrl()}/rest/v1/courses`, {
    method: 'POST',
    headers: {
      apikey: supabaseAnonKey(),
      Authorization: `Bearer ${access}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify({
      teacher_id: userId,
      title,
      subject,
      description: description || null,
    }),
  })

  const text = await res.text().catch(() => '')
  if (!res.ok) return NextResponse.json({ error: text || res.statusText }, { status: 400 })

  let created: any = null
  try {
    created = JSON.parse(text)?.[0] ?? null
  } catch {}

  if (created) {
    // profiles.total_sessions is maintained by a trigger on `courses` now.
    // Counting it here meant a read, a write and a race between two tabs, and
    // it went through the teacher's own token — so the number a student sees
    // in the directory could simply be typed in.
  }

  return NextResponse.json({ ok: true, course: created })
}

export async function DELETE(req: Request) {
  const access = cookies().get('dn_sb_access')?.value
  if (!access) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const payload = decodeJwtPayload(access)
  const userId = String(payload?.sub ?? '')
  if (!userId) return NextResponse.json({ error: 'Invalid session' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const courseId = String(body?.courseId ?? '').trim()
  if (!courseId) return NextResponse.json({ error: 'Missing courseId' }, { status: 400 })

  const res = await fetch(
    `${supabaseUrl()}/rest/v1/courses?id=eq.${encodeURIComponent(courseId)}&teacher_id=eq.${encodeURIComponent(userId)}`,
    {
      method: 'DELETE',
      headers: {
        apikey: supabaseAnonKey(),
        Authorization: `Bearer ${access}`,
        // Ask for the deleted rows back. A DELETE that matches nothing — a
        // stale id, or a lesson belonging to somebody else, which RLS filters
        // out — still answers 200, so without this the caller is told the
        // lesson was removed when it is still there.
        Prefer: 'return=representation',
      },
    }
  )

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    return NextResponse.json({ error: text || res.statusText }, { status: 400 })
  }

  const deleted = await res.json().catch(() => [])
  if (!Array.isArray(deleted) || deleted.length === 0) {
    return NextResponse.json({ error: 'Lesson not found, or not yours' }, { status: 404 })
  }

  try {
    // Same as above: the trigger decrements it.
  } catch {}

  return NextResponse.json({ ok: true })
}

