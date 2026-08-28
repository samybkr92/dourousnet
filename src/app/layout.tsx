import type { Metadata } from 'next'
import './globals.css'
// .dn tokens live here and are used by the landing, AppShell and auth screens.
import './marketing.css'
import { UiProvider } from '@/context/UiContext'
import { getServerLang } from '@/lib/i18n'

export const metadata: Metadata = {
  title: 'Dourous-Net',
  description: 'Plateforme de cours particuliers en Algérie | Private tutoring platform in Algeria',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = getServerLang()
  const dir = lang === 'ar' ? 'rtl' : 'ltr'
  return (
    <html lang={lang} dir={dir} suppressHydrationWarning>
      <head>
        {/* Display faces for the marketing surface (see marketing.css). Loaded via
            <link> rather than next/font so a blocked font fetch degrades to the
            fallback stack instead of failing the build. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Kalam:wght@300;400;700&family=Patrick+Hand&family=Shantell+Sans:wght@400;500;700;800&family=IBM+Plex+Mono:wght@500;600;700&family=Cairo:wght@400;600;700;800&display=swap"
        />
      </head>
      <body suppressHydrationWarning>
        <UiProvider initialLang={lang as any}>{children}</UiProvider>
      </body>
    </html>
  )
}
