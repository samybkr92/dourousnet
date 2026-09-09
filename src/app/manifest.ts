import type { MetadataRoute } from 'next'

/**
 * Installable metadata. Without this, adding the site to a home screen took a
 * screenshot of the page and called it an icon.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Dourous-Net',
    short_name: 'Dourous',
    description:
      'Lessons, files and revision in one place, for Algerian students and their teachers.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#0E1117',
    theme_color: '#0E1117',
    lang: 'fr',
    icons: [
      { src: '/icon', sizes: '32x32', type: 'image/png' },
      { src: '/apple-icon', sizes: '180x180', type: 'image/png', purpose: 'any' },
    ],
  }
}
