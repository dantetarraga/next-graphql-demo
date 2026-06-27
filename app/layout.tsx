import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Chakra_Petch } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const chakra = Chakra_Petch({
  variable: '--font-chakra',
  weight: ['400', '600', '700'],
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'GameVerse',
  description: 'Catálogo de videojuegos con GraphQL',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} ${chakra.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg text-text">
        <div className="noise" aria-hidden />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
