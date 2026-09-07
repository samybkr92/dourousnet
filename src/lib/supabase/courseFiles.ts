import { supabaseAnonKey, supabaseUrl } from './rest'

/** Where a lesson's material lives in the bucket. */
export function coursePrefix(teacherId: string, courseId: string) {
  return `${teacherId}/courses/${courseId}`
}

/**
 * Recount a lesson's files and store the total on the course row.
 *
 * The library shows a file count per lesson; counting at read time would mean
 * one storage listing per card. The number is kept on the row instead.
 *
 * It is recounted rather than incremented because uploads use `x-upsert`, so
 * replacing an existing file would otherwise inflate the total. One listing
 * per upload or delete is cheap; a wrong number on every card is not.
 *
 * Best-effort: a failure here leaves the count stale but must not fail the
 * upload the user actually asked for.
 */
export async function syncCourseFileCount(access: string, teacherId: string, courseId: string) {
  try {
    const h = { apikey: supabaseAnonKey(), Authorization: `Bearer ${access}`, 'Content-Type': 'application/json' }

    const listed = await fetch(`${supabaseUrl()}/storage/v1/object/list/interaction-files`, {
      method: 'POST',
      headers: h,
      body: JSON.stringify({ prefix: coursePrefix(teacherId, courseId), limit: 1000, offset: 0 }),
      cache: 'no-store',
    })
    if (!listed.ok) return

    const rows = (await listed.json().catch(() => [])) as any[]
    // A prefix listing includes the folder placeholder Supabase creates; only
    // entries with an id are real objects.
    const count = Array.isArray(rows) ? rows.filter((r) => r && r.id).length : 0

    await fetch(`${supabaseUrl()}/rest/v1/courses?id=eq.${encodeURIComponent(courseId)}`, {
      method: 'PATCH',
      headers: { ...h, Prefer: 'return=minimal' },
      body: JSON.stringify({ file_count: count }),
    })
  } catch {
    // Stale count, working upload. That is the right trade here.
  }
}
