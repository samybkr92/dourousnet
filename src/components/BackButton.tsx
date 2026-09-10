'use client'
import { useRouter } from 'next/navigation'
import { useUi } from '@/context/UiContext'
import { ArrowLeft } from 'lucide-react'

/**
 * `label` has no default string any more. It used to fall back to 'Retour',
 * so any caller that forgot to pass one rendered French on an English or
 * Arabic page — which is exactly what happened on the lesson and teacher
 * screens. Unlabelled, it now asks the translator for the word.
 */
export default function BackButton({ label, style = {} }: { label?: string; style?: React.CSSProperties }) {
  const router = useRouter()
  const { t } = useUi()
  const text = label ?? t('common', 'back')
  return (
    <button 
      onClick={() => router.back()}
      style={{ 
        background: 'none', border: 'none', padding: 0, cursor: 'pointer', 
        display: 'inline-flex', alignItems: 'center', gap: '.4rem', 
        fontSize: '.82rem', color: 'var(--text-3)', transition: 'color .15s',
        ...style 
      }}
      onMouseOver={e => (e.currentTarget.style.color = 'var(--text)')}
      onMouseOut={e => (e.currentTarget.style.color = 'var(--text-3)')}
    >
      <ArrowLeft size={13}/> {text}
    </button>
  )
}
