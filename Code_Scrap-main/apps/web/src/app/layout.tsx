import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '1910 // MESH — Job Listings',
  description: 'Autonomous scraper mesh and job intelligence dashboard.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <body className={`${inter.className} bg-[#f7f7f5] text-[#1c1c1a] antialiased min-h-screen selection:bg-[#e2e2de] selection:text-[#1c1c1a]`}>
        {children}
      </body>
    </html>
  );
}
