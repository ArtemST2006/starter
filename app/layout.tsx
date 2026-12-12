import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Практикум: блог и чат',
  description: 'Next.js App Router, route handlers, RSC и SSE',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <header className="topbar">
          <strong>Практикум · Next.js</strong>
          <nav>
            <Link href="/">Посты</Link>
            <Link href="/chat">Чат</Link>
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
