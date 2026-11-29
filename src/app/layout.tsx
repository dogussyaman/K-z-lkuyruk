import type { Metadata, Viewport } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Kızılkuyruk – Birlikte daha eğlenceli', description: 'Gece ormanında tilkinle koş, engelleri aş ve yarışın!', applicationName: 'Kızılkuyruk', appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'Kızılkuyruk' } };
export const viewport: Viewport = { themeColor: '#0a0620', width: 'device-width', initialScale: 1, viewportFit: 'cover' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="tr"><body>{children}</body></html>; }
