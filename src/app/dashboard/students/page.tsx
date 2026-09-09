import { cookies } from 'next/headers'
import { supabaseAnonKey, supabaseUrl } from '@/lib/supabase/rest'
import { decodeJwtPayload } from '@/lib/auth/jwt'
import { Roster, type RosterRow } from '@/components/dashboard/Roster'

/**
 * The teacher's class list.
 *
 * The other half of the enrolment relation: a student asks from Explore and
 * arrives here as a request, and admitting them is what makes this teacher's
 * lessons readable to them, because courses_select looks for an active row.
 *
 * RLS already returns only rows where the caller is the teacher; the filter
 * below is for clarity, not for safety.
 */
export default async function StudentsPage() {
  const access = cookies().get('dn_sb_access')?.value
  if (!access) return <Roster rows={[]} />

  const userId = String(decodeJwtPayload(access)?.sub ?? '')

  const res = await fetch(
    `${supabaseUrl()}/rest/v1/enrollments` +
      `?select=id,status,created_at,` +
      `student:profiles!enrollments_student_id_fkey(full_name,level,wilaya,avatar)` +
      `&teacher_id=eq.${encodeURIComponent(userId)}` +
      `&order=created_at.desc`,
    {
      headers: { apikey: supabaseAnonKey(), Authorization: `Bearer ${access}` },
      cache: 'no-store',
    },
  )

  const rows: RosterRow[] = res.ok ? ((await res.json().catch(() => [])) as RosterRow[]) : []
  return <Roster rows={rows} />
}
