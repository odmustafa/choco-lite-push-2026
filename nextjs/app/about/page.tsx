import type { Metadata } from 'next'
import AboutClient from './AboutClient'

export const metadata: Metadata = {
  title: 'About • Chocolate and Art Show',
  description:
    'Born in Los Angeles, now a traveling celebration of emerging art, music, and California gourmet chocolate.',
}

export default function AboutPage() {
  return <AboutClient />
}
