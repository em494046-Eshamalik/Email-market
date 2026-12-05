import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Email Outreach Console | Gmail & AI Lead Automation',
  description: 'Personalized cold email outreach automation with Gmail OAuth 2.0, smart file parsing, AI reply classification, and positive lead alerts.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="antialiased selection:bg-indigo-500 selection:text-white" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
