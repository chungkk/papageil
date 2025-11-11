import type { Metadata } from 'next';
import './globals.css';
import Providers from './providers';
import Header from './components/Header';
import Footer from './components/Footer';

export const metadata: Metadata = {
  title: 'DeutschLernen - Deutsch lernen mit Shadowing und Diktat',
  description: 'Verbessern Sie Ihre Deutschkenntnisse mit modernen Shadowing- und Diktationsmethoden',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body className="min-h-screen flex flex-col">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
