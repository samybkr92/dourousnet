'use client'
import { Avatar, seedAvatar } from '@/components/avatar/Avatar'
import { useUi } from '@/context/UiContext'

/** Internal check page: every shared class the app uses, on one screen. */
export default function UiLab() {
  const { theme, setTheme, tint, setTint, TINTS } = useUi()
  return (
    <div className="page-wrap" style={{ padding: 28, maxWidth: 1100, margin: '0 auto' }}>
      <div className="kicker">Contrôle UI</div>
      <h1 className="page-title">Chrome partagé</h1>
      <p className="page-sub">Toutes les classes utilisées par le dashboard et l’auth.</p>

      <div style={{ display: 'flex', gap: 8, margin: '18px 0 28px', flexWrap: 'wrap' }}>
        {(['dark', 'grey', 'light'] as const).map((t) => (
          <button key={t} className={`btn btn-sm ${theme === t ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTheme(t)}>{t}</button>
        ))}
        {TINTS.map((t2) => (
          <button key={t2.c} className="btn btn-sm" aria-label={t2.name} onClick={() => setTint(t2.c)}
            style={{ background: t2.c, width: 34, boxShadow: tint === t2.c ? '0 0 0 3px var(--text)' : undefined }} />
        ))}
      </div>

      <h2 className="section-title">Boutons</h2>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', margin: '12px 0 28px' }}>
        <button className="btn btn-primary btn-md">Primaire</button>
        <button className="btn btn-outline btn-md">Contour</button>
        <button className="btn btn-success btn-md">Succès</button>
        <button className="btn btn-danger btn-md">Danger</button>
        <button className="btn btn-primary btn-sm">Petit</button>
        <button className="btn btn-primary btn-md" disabled>Désactivé</button>
      </div>

      <h2 className="section-title">Champs</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 16, margin: '12px 0 28px' }}>
        <div className="field"><label className="label">Nom complet</label><input className="input" placeholder="Ahmed Bensalem" /></div>
        <div className="field"><label className="label">Wilaya</label><select className="input"><option>Alger</option><option>Oran</option></select></div>
        <div className="field"><label className="label">Bio</label><textarea className="input" rows={2} placeholder="Quelques mots…" /></div>
      </div>

      <h2 className="section-title">Badges</h2>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', margin: '12px 0 28px' }}>
        {['badge-teacher', 'badge-student', 'badge-confirmed', 'badge-pending', 'badge-cancelled', 'badge-paid', 'badge-accent'].map((b) => (
          <span key={b} className={`badge ${b}`} style={{ padding: '5px 12px' }}>{b.replace('badge-', '')}</span>
        ))}
      </div>

      <h2 className="section-title">Cartes & statistiques</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 14, margin: '12px 0 20px' }}>
        {[['Cours', '24', 'mint'], ['Élèves', '156', 'sky'], ['Vues', '1.2k', 'pink'], ['Note', '4.9', 'amber']].map(([l, v, c]) => (
          <div key={l} className="stat-card" style={{ padding: 20 }}>
            <div className="stat-lbl">{l}</div>
            <div className="stat-val" style={{ fontFamily: 'var(--font-display)', fontSize: 40, lineHeight: 1, color: `var(--${c})` }}>{v}</div>
          </div>
        ))}
      </div>

      <div className="card card-hover" style={{ padding: 22, marginBottom: 14 }}>
        <h3 style={{ margin: '0 0 6px' }}>Limites &amp; Continuité</h3>
        <p style={{ color: 'var(--text-2)', margin: 0 }}>Cours complet + fiche d’exercices et corrigés.</p>
      </div>

      <h2 className="section-title">Liste d’enseignants</h2>
      <div style={{ display: 'grid', gap: 12, margin: '12px 0 28px' }}>
        {['Amine Belkacem', 'Nadia Haddad', 'Sofiane Mezali'].map((n) => (
          <div key={n} className="list-item" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 16 }}>
            <span className="av av-md" style={{ width: 52, height: 52, borderRadius: '50%', display: 'grid', placeItems: 'center' }}>
              <Avatar {...seedAvatar(n)} size={50} title={n} />
            </span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800 }}>{n}</div>
              <div style={{ color: 'var(--text-3)', fontSize: 13 }}>Mathématiques · Alger</div>
            </div>
            <span className="badge badge-teacher" style={{ padding: '5px 12px' }}>Prof</span>
            <button className="btn btn-primary btn-sm">Voir</button>
          </div>
        ))}
      </div>

      <h2 className="section-title">États</h2>
      <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
        <div className="err-box" style={{ padding: 14 }}>Identifiants incorrects.</div>
        <div className="ok-box" style={{ padding: 14 }}>Profil enregistré.</div>
        <div className="empty" style={{ padding: 28, textAlign: 'center', color: 'var(--text-3)' }}>Aucun cours pour l’instant.</div>
      </div>
    </div>
  )
}
