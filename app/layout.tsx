import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#090b10',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://ki-world.vercel.app'),
  title: {
    default: 'ABES Campus Oracle — Smart Student Portal & AI Hub',
    template: '%s | ABES Campus Oracle',
  },
  description:
    'ABES Campus Oracle (ikA\'s World) — Smart student portal for ABES Engineering College Ghaziabad. End-Term & MT-1/MT-2 Papers Hub, Advanced Bunk Master Attendance Calculator, Shared Notes Folders, Assignment Reminders, Live Timetable, Cabin Navigator, Canteen Menus & Zero-Ad Music Studio.',
  manifest: '/manifest.json',
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48 32x32 16x16', type: 'image/x-icon' },
      { url: '/icon-48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icon-96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'ABES Oracle',
  },
  keywords: [
    'ABES Campus Oracle',
    'ABES Engineering College',
    'ABES Campus Portal',
    'ABES Student Portal',
    'ABES CSE-2',
    'ABES End Term Papers PYQ',
    'ABES MT-2 Solved Papers',
    'ABES Bunk Calculator',
    'ABES Attendance Tracker',
    'ABES Timetable',
    'ikA World ABES',
    'Tea Mens Cafe ABES',
    'KJ Cafe Boys Hostel ABES',
  ],
  openGraph: {
    title: 'ABES Campus Oracle — Smart Student Portal & AI Hub',
    description:
      'End-Term & MT-1/MT-2 Papers Vault, Advanced Bunk Master, Shared Folders, Assignment Tracker, Live Timetable, Cabin Navigator & Hinglish Campus AI.',
    url: 'https://ki-world.vercel.app',
    siteName: 'ABES Campus Oracle',
    type: 'website',
    locale: 'en_IN',
    images: [
      {
        url: 'https://ki-world.vercel.app/og-image.png',
        width: 1200,
        height: 630,
        alt: 'ABES Campus Oracle — Smart Student Portal & AI Hub',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ABES Campus Oracle — Smart Student Portal & AI Hub',
    description:
      'Papers Hub, Bunk Master, Assignments, Live Timetable & Hinglish AI for ABES Engineering College.',
    images: ['https://ki-world.vercel.app/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
    },
  },
  verification: {
    google: 'mg4DCKQKoq5EqbihFk0ZyGX_qcnuOGXeqo1XcGYgYjs',
  },
};

const STRUCTURED_DATA_JSON = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'ABES Campus Oracle',
      alternateName: ["ikA's World", 'ABES Student Hub'],
      url: 'https://ki-world.vercel.app',
      logo: {
        '@type': 'ImageObject',
        url: 'https://ki-world.vercel.app/icon-512.png',
        width: 512,
        height: 512,
      },
    },
    {
      '@type': 'WebSite',
      name: 'ABES Campus Oracle',
      alternateName: ["ikA's World", 'ABES Student Hub'],
      url: 'https://ki-world.vercel.app',
      description:
        'ABES Campus Oracle: smart campus portal for ABES Engineering College with exam papers, Bunk Master attendance calculator, folders, timetable, and AI study assistant.',
    },
    {
      '@type': 'SoftwareApplication',
      name: 'ABES Campus Oracle',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web, Android, iOS',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
      url: 'https://ki-world.vercel.app',
    },
  ],
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: STRUCTURED_DATA_JSON }}
        />
      </head>
      <body className="bg-[#090b10] text-gray-100 antialiased selection:bg-red-600 selection:text-white">
        {children}
        <Analytics />
      </body>
    </html>
  );
}