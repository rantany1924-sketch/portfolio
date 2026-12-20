import type { Metadata } from 'next';
import CustomCursor from '@/components/CustomCursor';
import PortfolioChatbot from '@/components/PortfolioChatbot';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://diluxantany.com'),
  title: 'Dilux Antany — 3D Video Editor & Colorist Portfolio',
  description:
    'Cinematic scroll-driven 3D Timeline Tunnel portfolio for Dilux Antany showcasing Premiere Pro, DaVinci Resolve, After Effects, and Avid Media Composer workflows.',
  openGraph: {
    title: 'Dilux Antany — Video Editor & Colorist',
    description:
      'Commercials, music films, trailers, ACEScct color grading & motion design sculpted frame by frame.',
    type: 'website',
    images: [{ url: '/profile.jpg', alt: 'Dilux Antany' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dilux Antany — Video Editor & Colorist',
    description:
      'Cinematic 3D portfolio featuring editing, color grading, motion design & broadcast finishing.',
    images: ['/profile.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="font-sans antialiased bg-obsidian text-zinc-100 selection:bg-violet-500/30 selection:text-white"
      >
        <CustomCursor />
        {children}
        <PortfolioChatbot />
      </body>
    </html>
  );
}
