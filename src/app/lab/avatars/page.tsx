import { Avatar, hairSet, seedAvatar, EXPRESSIONS, BEARDS, SKIN_TONES } from '@/components/avatar/Avatar'

/** Internal review page for the character system. Not linked from the app. */
export default function AvatarLab() {
  const boy = hairSet('boy')
  const girl = hairSet('girl')

  return (
    <main style={{ background: '#0B0E13', color: '#F3F1EA', minHeight: '100vh', padding: 32, fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ fontSize: 26, margin: '0 0 4px' }}>Dourous-Net characters</h1>
      <p style={{ opacity: 0.6, margin: '0 0 28px', fontSize: 14 }}>Custom SVG · no external API</p>

      <Section title="Detail — craft check at 200px">
        <Cell label="Teacher, full beard">
          <Avatar gender="boy" hairIdx={0} expression="calm" beard="full" skinC="#CE8C58" hairC="#241813" shirtC="#0080D6" size={200} />
        </Cell>
        <Cell label="Student, big smile">
          <Avatar gender="girl" hairIdx={1} expression="smileBig" skinC="#EFC08F" hairC="#3B2418" shirtC="#FF2E88" size={200} />
        </Cell>
        <Cell label="Hijab, focused">
          <Avatar gender="girl" hairIdx={10} expression="driven" skinC="#E3A970" hatC="#9B5CFF" shirtC="#00D4FF" size={200} />
        </Cell>
        <Cell label="Cheeky, goatee">
          <Avatar gender="boy" hairIdx={5} expression="cheeky" beard="goatee1" skinC="#B0703F" hairC="#241813" shirtC="#00F5A0" size={200} />
        </Cell>
      </Section>

      <Section title="Hair — students & teachers (male)">
        {boy.map((s, i) => (
          <Cell key={s.id} label={s.label}>
            <Avatar gender="boy" hairIdx={i} expression="smile" skinC="#EFC08F" hairC="#241813" shirtC="#0080D6" hatC="#00A86B" size={92} />
          </Cell>
        ))}
      </Section>

      <Section title="Hair — students & teachers (female)">
        {girl.map((s, i) => (
          <Cell key={s.id} label={s.label}>
            <Avatar gender="girl" hairIdx={i} expression="smile" skinC="#E3A970" hairC="#241813" shirtC="#FF2E88" hatC="#9B5CFF" size={92} />
          </Cell>
        ))}
      </Section>

      <Section title="Expressions">
        {EXPRESSIONS.map((e) => (
          <Cell key={e.v} label={e.label}>
            <Avatar gender="boy" hairIdx={3} expression={e.v} skinC="#CE8C58" hairC="#241813" shirtC="#00F5A0" size={92} />
          </Cell>
        ))}
      </Section>

      <Section title="Beards">
        {BEARDS.map((b) => (
          <Cell key={b.v || 'none'} label={b.label}>
            <Avatar gender="boy" hairIdx={0} expression="calm" beard={b.v} skinC="#B0703F" hairC="#241813" shirtC="#FFD400" size={92} />
          </Cell>
        ))}
      </Section>

      <Section title="Skin range">
        {SKIN_TONES.map((t, i) => (
          <Cell key={t} label={t}>
            <Avatar gender={i % 2 ? 'girl' : 'boy'} hairIdx={i} expression="smile" skinC={t} hairC="#241813" shirtC="#9B5CFF" size={92} />
          </Cell>
        ))}
      </Section>

      <Section title="Seeded (what a teacher list looks like)">
        {['Yacine', 'M. Belkacem', 'Amina', 'Sofiane', 'Nadia', 'Karim', 'Lina', 'Bilal', 'Rania', 'Mehdi', 'Sara', 'Adel'].map((n) => (
          <Cell key={n} label={n}>
            <Avatar {...seedAvatar(n)} size={92} bg="#161B24" />
          </Cell>
        ))}
      </Section>

      <Section title="Small sizes (legibility check)">
        {[28, 36, 44, 56, 72].map((s) => (
          <Cell key={s} label={`${s}px`}>
            <Avatar {...seedAvatar('Yacine')} size={s} />
          </Cell>
        ))}
      </Section>
    </main>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section data-section={title} style={{ marginBottom: 34 }}>
      <h2 style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: 1.2, opacity: 0.55, margin: '0 0 12px' }}>{title}</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>{children}</div>
    </section>
  )
}

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div data-cell={label} style={{ background: '#161B24', border: '1px solid rgba(255,255,255,.1)', borderRadius: 14, padding: '10px 10px 8px', textAlign: 'center', minWidth: 108 }}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', minHeight: 96 }}>{children}</div>
      <div style={{ fontSize: 11, opacity: 0.6, marginTop: 6 }}>{label}</div>
    </div>
  )
}
