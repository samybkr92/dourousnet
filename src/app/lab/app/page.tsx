'use client'
import { AppShell, type Notif } from '@/components/app/AppShell'
import { StudentHome } from '@/components/app/StudentHome'

/** Internal preview — the real dashboard sits behind auth. */
const notifs: Notif[] = [
  { id: '1', icon: '📘', tone: 'violet', unread: true, title: 'Nouveau cours publié', sub: 'Limites & Continuité — M. Belkacem', time: 'il y a 2 h' },
  { id: '2', icon: '🔥', tone: 'pink', unread: true, title: 'Série de 7 jours !', sub: 'Continuez pour atteindre 8.', time: 'aujourd’hui' },
  { id: '3', icon: '✅', tone: 'mint', unread: false, title: 'Quiz terminé', sub: '8/10 sur Dérivées', time: 'hier' },
]

const courses = [
  { id: '1', title: 'Limites & Continuité', subject: 'Mathématiques', teacher: 'M. Belkacem', files: 4, progress: 74, updated: 'il y a 2 j', tone: 'violet' },
  { id: '2', title: 'Les dérivées partielles', subject: 'Mathématiques', teacher: 'M. Belkacem', files: 3, progress: 40, updated: 'il y a 5 j', tone: 'mint' },
  { id: '3', title: 'Ondes et vibrations', subject: 'Physique-Chimie', teacher: 'Mme Haddad', files: 6, progress: 0, updated: 'hier', tone: 'sky' },
  { id: '4', title: 'La Régence d’Alger', subject: 'Histoire-Géo', teacher: 'M. Mezali', files: 2, progress: 22, updated: 'il y a 1 sem', tone: 'amber' },
]

export default function LabApp() {
  return (
    <AppShell me={{ name: 'Yacine Amrani' }} streak={7} notifs={notifs}>
      <StudentHome
        name="Yacine Amrani"
        courses={courses}
        upcoming={[
          { id: 'u1', title: 'Réviser les limites', mins: 25 },
          { id: 'u2', title: 'Quiz — dérivées', mins: 10 },
          { id: 'u3', title: 'Lire : ondes', mins: 35 },
        ]}
        teachers={[
          { id: 't1', name: 'Amine Belkacem', subject: 'Mathématiques', rating: '4.9' },
          { id: 't2', name: 'Nadia Haddad', subject: 'Physique-Chimie', rating: '4.7' },
          { id: 't3', name: 'Sofiane Mezali', subject: 'Histoire-Géo', rating: '4.8' },
        ]}
        friends={[
          { name: 'Lina Cherif', xp: 3120, streak: 12 },
          { name: 'Karim Boudiaf', xp: 2480, streak: 5 },
          { name: 'Rania Ould', xp: 1890, streak: 9 },
        ]}
        quests={[
          { name: 'Lire 2 cours', reward: '+50 XP', done: 1, total: 2 },
          { name: 'Terminer un quiz', reward: '+30 XP', done: 1, total: 1 },
          { name: '30 min de lecture', reward: '+40 XP', done: 18, total: 30 },
        ]}
      />
    </AppShell>
  )
}
