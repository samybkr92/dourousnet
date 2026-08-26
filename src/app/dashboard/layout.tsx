import { getServerLang, ts } from '@/lib/i18n'
import { getServerUserAndProfile } from '@/lib/auth/session'
import { AppShell, type Notif } from '@/components/app/AppShell'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await getServerUserAndProfile()
  const lang = getServerLang()
  const t = (s: string, k: string) => ts(lang as any, s, k)
  const fr = lang === 'fr'

  const name = profile?.full_name ?? t('nav', 'dashboard')

  // Sample feed until the notifications table lands; shape matches the mockup.
  const notifs: Notif[] = [
    { id: '1', icon: '📘', tone: 'violet', unread: true,
      title: fr ? 'Nouveau cours publié' : 'New lesson published',
      sub: fr ? 'Limites & Continuité — M. Belkacem' : 'Limits & Continuity — M. Belkacem',
      time: fr ? 'il y a 2 h' : '2h ago' },
    { id: '2', icon: '🔥', tone: 'pink', unread: true,
      title: fr ? 'Série de 7 jours !' : '7-day streak!',
      sub: fr ? 'Continuez pour atteindre 8.' : 'Keep going to reach 8.',
      time: fr ? 'aujourd’hui' : 'today' },
    { id: '3', icon: '✅', tone: 'mint', unread: false,
      title: fr ? 'Quiz terminé' : 'Quiz complete',
      sub: fr ? '8/10 sur Dérivées' : '8/10 on Derivatives',
      time: fr ? 'hier' : 'yesterday' },
  ]

  return (
    <AppShell me={{ name }} streak={7} notifs={notifs}>
      {children}
    </AppShell>
  )
}
