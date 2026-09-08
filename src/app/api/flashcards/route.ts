import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { decodeJwtPayload } from '@/lib/auth/jwt'
import { isTeacher, teacherOnlyMessage } from '@/lib/auth/role'
import { supabaseAnonKey, supabaseUrl } from '@/lib/supabase/rest'

/**
 * Flashcards for the quiz screen.
 *
 * Cards belong to a lesson and are written by the teacher who owns it; RLS
 * enforces both halves of that, so this route only shapes the request.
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

/** GET /api/flashcards[?courseId=…] — one lesson's deck, or a mixed one. */
export async function GET(req: Request) {
  const { access } = session()
  if (!access) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const courseId = (new URL(req.url).searchParams.get('courseId') ?? '').trim()

  // Card rows carry no lesson title, and the quiz labels each card with its
  // subject, so the lessons come along in the same request via the embed.
  let query =
    `${supabaseUrl()}/rest/v1/flashcards` +
    `?select=id,question,answer,course_id,courses(title,subject)` +
    `&order=created_at.asc&limit=200`
  if (courseId) query += `&course_id=eq.${encodeURIComponent(courseId)}`

  const res = await fetch(query, { headers: headers(access), cache: 'no-store' })
  const text = await res.text().catch(() => '')
  if (!res.ok) return NextResponse.json({ error: text || res.statusText }, { status: 400 })

  let rows: any[] = []
  try {
    rows = JSON.parse(text)
  } catch {}

  const cards = rows.map((r) => ({
    id: r.id,
    q: r.question,
    a: r.answer,
    courseId: r.course_id,
    subject: r.courses?.subject || r.courses?.title || '—',
  }))
  return NextResponse.json({ cards })
}

/** POST /api/flashcards — add a card to a lesson you own. */
export async function POST(req: Request) {
  const { access, userId } = session()
  if (!access) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  // Cards belong to the lesson's author, and only a teacher can be one. The
  // insert policy already requires ownership of the course, so this is the
  // legible refusal rather than the gate itself.
  if (!(await isTeacher(access, userId))) {
    return NextResponse.json({ error: teacherOnlyMessage('fr') }, { status: 403 })
  }

  const body = await req.json().catch(() => null)
  const courseId = String(body?.courseId ?? '').trim()
  const question = String(body?.question ?? '').trim()
  const answer = String(body?.answer ?? '').trim()

  if (!courseId || !question || !answer) {
    return NextResponse.json({ error: 'Missing courseId, question or answer' }, { status: 400 })
  }
  // Mirrors the table's own CHECK, so an over-long card is refused here with a
  // legible message rather than as a constraint violation.
  if (question.length > 500 || answer.length > 800) {
    return NextResponse.json({ error: 'Question or answer is too long' }, { status: 400 })
  }

  const res = await fetch(`${supabaseUrl()}/rest/v1/flashcards`, {
    method: 'POST',
    headers: { ...headers(access), Prefer: 'return=representation' },
    body: JSON.stringify({ course_id: courseId, question, answer }),
  })
  const text = await res.text().catch(() => '')
  if (!res.ok) return NextResponse.json({ error: text || res.statusText }, { status: 400 })

  let card: any = null
  try {
    card = JSON.parse(text)?.[0] ?? null
  } catch {}
  return NextResponse.json({ ok: true, card })
}

/** DELETE /api/flashcards — remove a card from a lesson you own. */
export async function DELETE(req: Request) {
  const { access } = session()
  if (!access) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const id = String(body?.id ?? '').trim()
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  // return=representation so a delete that matched nothing can be told apart
  // from one that worked; RLS filters other people's cards out silently, and
  // PostgREST answers 200 either way.
  const res = await fetch(`${supabaseUrl()}/rest/v1/flashcards?id=eq.${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { ...headers(access), Prefer: 'return=representation' },
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    return NextResponse.json({ error: text || res.statusText }, { status: 400 })
  }
  const deleted = await res.json().catch(() => [])
  if (!Array.isArray(deleted) || deleted.length === 0) {
    return NextResponse.json({ error: 'Card not found, or not yours' }, { status: 404 })
  }
  return NextResponse.json({ ok: true })
}
