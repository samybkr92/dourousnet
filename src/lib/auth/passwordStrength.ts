import { createHash } from 'crypto'

/**
 * Password checks for sign-up.
 *
 * Supabase offers leaked-password protection as a project setting, which
 * checks new passwords against Have I Been Pwned. That setting is not
 * reachable from here, so the same check runs in the register route instead.
 *
 * Privacy: the password never leaves this server. HIBP's range API takes the
 * first five hex characters of the SHA-1 and returns every suffix sharing that
 * prefix — tens of thousands of them — and the comparison happens locally. The
 * service cannot tell which candidate was being asked about, and never sees
 * the password, the full hash, or who is signing up.
 */

/** Below this, a password is guessable regardless of what else it contains. */
const MIN_LENGTH = 8

export type PasswordVerdict = { ok: true } | { ok: false; reason: 'short' | 'breached' }

function sha1Upper(s: string) {
  return createHash('sha1').update(s, 'utf8').digest('hex').toUpperCase()
}

/**
 * True when this password appears in a known breach corpus.
 *
 * Fails OPEN. If HIBP is slow or down, a sign-up must still succeed — an
 * outage at a third party is not a reason to stop people making accounts, and
 * the failure mode of failing closed (nobody can register) is far worse than
 * letting a weak password through until the service returns.
 */
async function isBreached(password: string): Promise<boolean> {
  const hash = sha1Upper(password)
  const prefix = hash.slice(0, 5)
  const suffix = hash.slice(5)

  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 2500)
  try {
    const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      signal: ctrl.signal,
      headers: { 'Add-Padding': 'true' },   // pads the reply so its size leaks nothing
      cache: 'no-store',
    })
    if (!res.ok) return false
    const body = await res.text()
    for (const line of body.split('\n')) {
      const [candidate, count] = line.trim().split(':')
      // A padded response includes decoy rows with a count of 0; a real hit
      // always carries a positive count.
      if (candidate === suffix && Number(count) > 0) return true
    }
    return false
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}

export async function checkPassword(password: string): Promise<PasswordVerdict> {
  if (password.length < MIN_LENGTH) return { ok: false, reason: 'short' }
  if (await isBreached(password)) return { ok: false, reason: 'breached' }
  return { ok: true }
}

/** Wording the sign-up form can show as-is. */
export function passwordMessage(reason: 'short' | 'breached', lang: string) {
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  if (reason === 'short') {
    return fr ? `Le mot de passe doit faire au moins ${MIN_LENGTH} caractères.`
      : ar ? `يجب أن تتكوّن كلمة السر من ${MIN_LENGTH} أحرف على الأقل.`
      : `Password must be at least ${MIN_LENGTH} characters.`
  }
  return fr
    ? 'Ce mot de passe apparaît dans une fuite de données connue. Choisissez-en un autre.'
    : ar
      ? 'كلمة السر هذه ظهرت في تسريب بيانات معروف. اختر كلمة أخرى.'
      : 'This password has appeared in a known data breach. Please choose another.'
}
