'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useUi } from '@/context/UiContext'
import { WILAYAS } from '@/lib/wilayas'
import { AuthShell, authField, authLabel } from '@/components/auth/AuthShell'

type Role = 'student' | 'teacher'


const LEVELS = ['Primaire', 'Moyen (CEM)', 'Lycée', '1ère AS', '2ème AS', '3ème AS (BAC)', 'Université']
const SPECIALTIES = ['Mathématiques', 'Physique-Chimie', 'Sciences Naturelles', 'Français', 'Anglais', 'Arabe', 'Histoire-Géographie', 'Philosophie', 'Informatique']

export default function RegisterPage() {
  const router = useRouter()
  const { lang } = useUi()
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)

  const [role, setRole] = useState<Role>('student')
  const [form, setForm] = useState({ fullName: '', email: '', password: '', level: 'Lycée', wilaya: 'Alger', specialty: 'Mathématiques' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Unchanged from the previous page: same endpoint and payload shape.
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: form.fullName,
        email: form.email,
        password: form.password,
        role,
        // So a rejected password comes back worded in the reader's language.
        lang,
        wilaya: form.wilaya,
        level: role === 'student' ? form.level : undefined,
        specialty: role === 'teacher' ? form.specialty : undefined,
      }),
    })
    const json = await res.json().catch(() => null)
    if (!res.ok) {
      setError(String(json?.error ?? T('Inscription échouée', 'Registration failed', 'فشل التسجيل')))
      setLoading(false)
      return
    }
    // The account can be created without a session: that happens when the
    // Supabase project still demands an emailed confirmation link. There is no
    // cookie to travel on in that case, so pushing to the dashboard just
    // bounced straight back to the login page with nothing said. Say it.
    if (json?.needsEmailConfirm) {
      setError(
        T(
          'Compte créé. Confirmez votre adresse par e-mail, puis connectez-vous.',
          'Account created. Confirm your address by email, then log in.',
          'تم إنشاء الحساب. أكّد بريدك الإلكتروني ثم سجّل الدخول.',
        ),
      )
      setLoading(false)
      return
    }
    // A hard navigation, not router.push. A soft one keeps Next's router
      // cache, so the dashboard layout rendered for the PREVIOUS account is
      // reused: sign out of a student and into a teacher and you get the
      // student's nav and the student's face, with Explore still on the bar
      // for someone the middleware then redirects away from it. Changing
      // identity has to rebuild the whole tree.
      window.location.assign('/dashboard')
  }

  const roleCard = (r: Role, label: string, hint: string, icon: React.ReactNode) => {
    const on = role === r
    return (
      <button type="button" onClick={() => setRole(r)} aria-pressed={on}
        style={{
          cursor: 'pointer', padding: '10px 12px', textAlign: 'start',
          borderRadius: r === 'student' ? '20px 8px 20px 8px' : '8px 20px 8px 20px',
          border: '2.5px solid var(--ink)',
          background: on ? 'color-mix(in srgb, var(--tint) 24%, var(--surface))' : 'var(--surface)',
          boxShadow: on ? '3px 3px 0 0 var(--ink)' : 'none',
          color: 'inherit', font: 'inherit',
        }}>
        <span style={{ color: on ? 'var(--tint)' : 'var(--fg-3)', display: 'block' }}>{icon}</span>
        <span style={{ display: 'block', fontSize: 14, fontWeight: 700, marginTop: 8 }}>{label}</span>
        <span style={{ display: 'block', fontSize: 11.5, color: 'var(--fg-3)' }}>{hint}</span>
      </button>
    )
  }

  return (
    <AuthShell
      title={T('Créer un compte', 'Create your account', 'أنشئ حسابك')}
      sub={T('Gratuit. 30 secondes.', 'Free. Takes 30 seconds.', 'مجاني. 30 ثانية.')}
    >
      <form onSubmit={submit}>
        {error && (
          <div role="alert" style={{ padding: '10px 12px', marginBottom: 12, borderRadius: 12, border: '2px solid var(--ink)', background: 'color-mix(in srgb, var(--coral) 20%, transparent)', fontSize: 13, fontWeight: 700 }}>
            {error}
          </div>
        )}

        <div style={{ marginBottom: 12 }}>
          <div className="mono" style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--fg-3)', marginBottom: 7 }}>
            {T('Je suis', 'I am a', 'أنا')}
          </div>
          <div className="dash-split" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
            {roleCard('student', T('Élève', 'Student', 'طالب'), T('Lire & télécharger', 'Read & download', 'قراءة وتحميل'),
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 8.5 12 4l9 4.5-9 4.5z" /><path d="M7 11v4.5c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5V11" /></svg>)}
            {roleCard('teacher', T('Enseignant', 'Teacher', 'أستاذ'), T('Publier des cours', 'Publish lessons', 'نشر الدروس'),
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="13" rx="1.6" /><path d="M8 21h8M12 17v4" /></svg>)}
          </div>
        </div>

        <div style={{ marginBottom: 10 }}>
          <div style={authLabel}>{T('Nom complet', 'Full name', 'الاسم الكامل')}</div>
          <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Yacine Meddah" style={authField} />
        </div>

        <div style={{ marginBottom: 10 }}>
          <div style={authLabel}>{T('Email', 'Email', 'البريد')}</div>
          <input type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@universite.dz" style={authField} />
        </div>

        <div style={{ marginBottom: 10 }}>
          <div style={authLabel}>{T('Mot de passe', 'Password', 'كلمة السر')}</div>
          <input type="password" required minLength={8} autoComplete="new-password" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••••" style={authField} />
        </div>

        <div className="dash-split" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9, marginBottom: 14 }}>
          <div>
            <div style={authLabel}>{T('Wilaya', 'Wilaya', 'الولاية')}</div>
            <select value={form.wilaya} onChange={(e) => setForm({ ...form, wilaya: e.target.value })} style={authField}>
              {WILAYAS.map((w) => <option key={w}>{w}</option>)}
            </select>
          </div>
          <div>
            <div style={authLabel}>{role === 'teacher' ? T('Matière', 'Subject', 'المادة') : T('Niveau', 'Level', 'المستوى')}</div>
            {role === 'teacher' ? (
              <select value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} style={authField}>
                {SPECIALTIES.map((s) => <option key={s}>{s}</option>)}
              </select>
            ) : (
              <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} style={authField}>
                {LEVELS.map((l) => <option key={l}>{l}</option>)}
              </select>
            )}
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn"
          style={{ width: '100%', padding: 11, fontSize: 14, background: 'var(--tint)', color: 'var(--tint-fg)', borderRadius: '18px 8px 18px 8px', opacity: loading ? .7 : 1 }}>
          {loading ? T('Création…', 'Creating…', '...جارٍ') : T('Créer mon compte', 'Create account', 'أنشئ حسابي')}
        </button>

        <p style={{ fontSize: 13, color: 'var(--fg-2)', textAlign: 'center', margin: '14px 0 0' }}>
          {T('Déjà inscrit ?', 'Already have an account?', 'لديك حساب؟')}{' '}
          <Link href="/auth/login" style={{ fontWeight: 700 }}>{T('Se connecter', 'Sign in', 'دخول')}</Link>
        </p>
      </form>
    </AuthShell>
  )
}
