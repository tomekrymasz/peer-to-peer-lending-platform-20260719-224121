import React from 'react';
import { Navbar, Footer } from '../components/nav';
import '../globals.css';

export const metadata = {
  title: 'Apex Lending - Production Fintech Solution',
  description: 'Enterprise grade lending and investing portal built on Next.js 14 and Prisma.'
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full bg-slate-950 text-slate-100 selection:bg-emerald-500/30">
      <body className="h-full flex flex-col font-sans">
        <Navbar />
        <main className="flex-grow">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
