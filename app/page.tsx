'use client';

import dynamic from 'next/dynamic';
import { useCallback, useRef, useState } from 'react';
import Navbar from '@/components/Navbar';
import ShowreelModal from '@/components/ShowreelModal';
import Projects3DScroll from '@/components/Projects3DScroll';
import StudioSections from '@/components/StudioSections';
import ColorGradeSlider from '@/components/ColorGradeSlider';
import TrustSection from '@/components/TrustSection';
import PricingSection from '@/components/PricingSection';
import WhatsAppContact from '@/components/WhatsAppContact';
import { SOCIAL_LINKS } from '@/lib/contactConfig';

const Scene3D = dynamic(() => import('@/components/Scene3D'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-obsidian gap-4">
      <div className="w-10 h-10 rounded-full border-2 border-white/15 border-t-cyan-400 animate-spin" />
      <p className="font-mono text-[11px] tracking-[0.22em] text-zinc-400 uppercase">
        Loading 3D Timeline Tunnel…
      </p>
    </div>
  ),
});

export default function HomePage() {
  const tunnelTrackRef = useRef<HTMLDivElement>(null);
  const [activeStopIndex, setActiveStopIndex] = useState(0);
  const [modalMode, setModalMode] = useState<'showreel' | 'booking' | null>(null);

  const handleJumpToStop = useCallback((offset: number) => {
    const track = tunnelTrackRef.current;
    if (!track) return;
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const trackScrollable = Math.max(0, track.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: trackTop + Math.max(0, Math.min(1, offset)) * trackScrollable,
      behavior: 'smooth',
    });
  }, []);

  const handleScrollToProjects = useCallback(() => {
    const el = document.getElementById('projects-3d');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleScrollToDisciplines = useCallback(() => {
    const el = document.getElementById('six-disciplines');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <main className="relative bg-obsidian text-zinc-100">
      <Navbar
        activeStopIndex={activeStopIndex}
        onOpenBooking={() => setModalMode('booking')}
        onOpenDisciplines={handleScrollToDisciplines}
      />

      {/* 1. Native 600vh Scroll Track holding the sticky full-screen 3D Timeline Tunnel */}
      <div ref={tunnelTrackRef} className="relative h-[600vh] w-full">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <Scene3D
            trackRef={tunnelTrackRef}
            onJumpToStop={handleJumpToStop}
            onActiveStopChange={setActiveStopIndex}
            onOpenShowreel={() => setModalMode('showreel')}
            onOpenBooking={() => setModalMode('booking')}
            onScrollToDisciplines={handleScrollToProjects}
          />
        </div>
      </div>

      {/* 2. 3D Side-Scroll Featured Projects Reel Track (vertical scroll -> horizontal 3D arc) */}
      <Projects3DScroll onOpenShowreel={() => setModalMode('showreel')} />

      {/* 3. Continuous Editorial Pipeline Flow & Six Disciplines */}
      <section className="relative z-20 bg-obsidian border-t border-white/10">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-55"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(0,229,255,0.14), rgba(112,0,255,0.08) 42%, transparent 72%)',
          }}
        />

        <div className="relative max-w-6xl mx-auto px-6 sm:px-10 pt-24 sm:pt-32 pb-20 space-y-24 sm:space-y-32">
          <StudioSections
            onOpenBooking={() => setModalMode('booking')}
            onOpenShowreel={() => setModalMode('showreel')}
          />

          <ColorGradeSlider />

          <TrustSection />

          <PricingSection />

          <WhatsAppContact />

          <footer className="pt-8 pb-20 sm:pb-0 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-[10px] tracking-[0.2em] text-zinc-500 uppercase text-center">
            <span>© 2026 Dilux Antany</span>
            <div className="flex flex-wrap items-center justify-center gap-5">
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.href.startsWith('http') ? '_blank' : undefined}
                  rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="text-zinc-400 hover:text-cyan-300 transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <span>Edit · Color Grade · Motion</span>
          </footer>
        </div>
      </section>

      <ShowreelModal mode={modalMode} onClose={() => setModalMode(null)} />
    </main>
  );
}
