import type { Metadata } from 'next'
import './globals.css'
// .dn tokens live here and are used by the landing, AppShell and auth screens.
import './marketing.css'
import { UiProvider } from '@/context/UiContext'
import { Splash } from '@/components/brand/Splash'
import { CursorFx } from '@/components/brand/CursorFx'
import { getServerLang } from '@/lib/i18n'

/**
 * Two lines of title and description were the whole of it, so a link pasted
 * into LinkedIn, WhatsApp or Slack rendered as a bare box with the domain in
 * it - no image, no title, no summary. metadataBase is what lets Next resolve
 * opengraph-image.tsx to an absolute URL, which every one of those crawlers
 * requires.
 */
const SITE = 'https://dourousnet.vercel.app'
const DESCRIPTION =
  'Your teachers publish their lessons and files; you read them, test yourself with built-in ' +
  'flashcards and quizzes, and plan your week around them. Streaks, XP and achievements to keep ' +
  'you at it. Built for Algerian students.'

/**
 * Bumped whenever the icon has to be re-fetched by clients that already have
 * one. Favicons are cached far more aggressively than ordinary assets — often
 * kept per-origin and reused without revalidating, and a browser that once
 * cached a 404 for /favicon.ico will happily keep drawing its own generated
 * letter tile instead. /icon carries a content hash so it refreshes itself,
 * but /favicon.ico is a fixed URL, so the only way to reach a stale client is
 * to change the URL it asks for.
 */
const ICON_V = '3'

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  icons: {
    icon: [
      { url: `/favicon.ico?v=${ICON_V}`, sizes: '32x32', type: 'image/x-icon' },
      { url: `/icon?v=${ICON_V}`, sizes: '32x32', type: 'image/png' },
    ],
    shortcut: [{ url: `/favicon.ico?v=${ICON_V}` }],
    apple: [{ url: `/apple-icon?v=${ICON_V}`, sizes: '180x180' }],
  },
  title: { default: 'Dourous-Net', template: '%s · Dourous-Net' },
  description: DESCRIPTION,
  applicationName: 'Dourous-Net',
  keywords: ['Algérie', 'cours', 'lycée', 'BAC', 'révision', 'dourous', 'دروس'],
  openGraph: {
    type: 'website',
    siteName: 'Dourous-Net',
    title: 'Dourous-Net — every lesson your teacher gives, in one place',
    description: DESCRIPTION,
    url: SITE,
    locale: 'fr_DZ',
    alternateLocale: ['en_US', 'ar_DZ'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dourous-Net — every lesson your teacher gives, in one place',
    description: DESCRIPTION,
  },
}


/**
 * The webfont request, trimmed to what the page actually uses.
 *
 * This was eighteen weight variants across six families in one render-
 * blocking stylesheet: 657KB of font on a cold load, measured, which is most
 * of the reason the site felt slow on a phone.
 *
 * Two cuts, neither of which changes how anything looks:
 *
 *   Weights nobody asks for. Caveat 500, Kalam 300, Shantell 500 and 800, and
 *   IBM Plex Mono 500 appear in no rule in this codebase — they were being
 *   downloaded so a browser could pick one that nothing selects.
 *
 *   Cairo, unless the reader is on the Arabic build. It is the Arabic face and
 *   the largest of the six, and it was being sent to every French and English
 *   visitor to sit unused. The other families keep it in their stacks, so an
 *   Arabic string still renders correctly wherever it appears; only the
 *   Arabic UI pays to download it.
 */
function fontHref(lang: string): string {
  const families = [
    'Caveat:wght@600;700',
    'Kalam:wght@400;700',
    'Patrick+Hand',
    'Shantell+Sans:wght@400;700',
    'IBM+Plex+Mono:wght@600;700',
  ]
  if (lang === 'ar') families.push('Cairo:wght@400;700')
  return `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&')}&display=swap`
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = getServerLang()
  const dir = lang === 'ar' ? 'rtl' : 'ltr'
  return (
    <html lang={lang} dir={dir} suppressHydrationWarning>
      <head>
        {/* Runs before the first paint, so a tab that has already seen the
            opening animation never flashes it. The overlay is server-rendered
            on purpose — that is what puts it in front of the page instead of
            arriving on top a moment later — which means the only way to skip
            it without a flash is to know before anything is drawn. Same
            reasoning as a theme flicker guard. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(sessionStorage.getItem('dn_splash')==='1')" +
              "document.documentElement.classList.add('dn-seen')}" +
              "catch(e){document.documentElement.classList.add('dn-seen')}",
          }}
        />
        {/* Display faces for the marketing surface (see marketing.css). Loaded via
            <link> rather than next/font so a blocked font fetch degrades to the
            fallback stack instead of failing the build. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={fontHref(lang)} />
      </head>
      <body suppressHydrationWarning>
        <UiProvider initialLang={lang as any}><Splash /><CursorFx />{children}</UiProvider>
      </body>
    </html>
  )
}
