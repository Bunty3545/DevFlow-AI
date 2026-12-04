import './globals.css';
import type { Metadata, Viewport } from 'next';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../components/ui/Toast';
import DashboardLayout from '../components/layout/DashboardLayout';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://devflow-ai.example.com';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7F8FA' },
    { media: '(prefers-color-scheme: dark)', color: '#080D1A' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'DevFlow AI | Predictive Project & Capital Intelligence Platform',
    template: '%s | DevFlow AI',
  },
  description:
    'Enterprise project intelligence platform combining Earned Value Management (EVM), Monte Carlo schedule forecasting, GIS corridor surveillance, and AI governance.',
  applicationName: 'DevFlow AI',
  keywords: [
    'DevFlow AI',
    'Earned Value Management',
    'Predictive Risk Analytics',
    'Monte Carlo Forecasting',
    'Infrastructure Monitoring',
    'MoSPI',
    'GIS Telemetry',
  ],
  authors: [{ name: 'DevFlow AI Engineering' }],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    siteName: 'DevFlow AI',
    title: 'DevFlow AI | Predictive Project & Capital Intelligence Platform',
    description:
      'Real-time EVM forecasting, Monte Carlo P10/P50/P90 risk analytics, and GIS project surveillance.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DevFlow AI | Predictive Project & Capital Intelligence',
    description:
      'Enterprise project intelligence with EVM forecasting, Monte Carlo risk simulation, and AI governance.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased selection:bg-blue-600 selection:text-white">
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <DashboardLayout>{children}</DashboardLayout>
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
