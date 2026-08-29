'use client'
import { useState } from 'react'
import { AppShell } from '@/components/app/AppShell'
import { AvatarComposer } from '@/components/app/AvatarComposer'
import { DEFAULT_AVATAR, type AvatarConfig } from '@/components/avatar/Avatar'

/** Internal preview — the real composer lives on the profile, behind auth. */
export default function LabComposer() {
  const [cfg, setCfg] = useState<AvatarConfig>(DEFAULT_AVATAR)
  return (
    <AppShell me={{ name: 'Yacine Amrani', avatar: cfg }}>
      <section style={{ background: 'var(--glass-bg)', border: '2.5px solid var(--ink)', borderRadius: '26px 12px 26px 12px', padding: 24, boxShadow: '5px 5px 0 0 var(--ink)' }}>
        <h2 className="script" style={{ fontSize: 30, margin: '0 0 4px' }}>Composez votre personnage</h2>
        <p style={{ color: 'var(--fg-2)', margin: '0 0 20px', fontSize: 14 }}>Coiffure, barbe, teint, tenue.</p>
        <AvatarComposer value={cfg} onChange={setCfg} />
      </section>
    </AppShell>
  )
}
