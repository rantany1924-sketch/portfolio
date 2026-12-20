'use client';

import Link from 'next/link';
import { Clapperboard, Grid2x2 } from 'lucide-react';
import { TIMELINE_STOPS } from '@/lib/timelineData';
import SoundToggle from './SoundToggle';

interface NavbarProps {
  activeStopIndex: number;
  onOpenBooking: () => void;
  onOpenDisciplines: () => void;
}

export default function Navbar({
  activeStopIndex,
  onOpenBooking,
  onOpenDisciplines,
}: NavbarProps) {
  const activeStop = TIMELINE_STOPS[activeStopIndex] ?? TIMELINE_STOPS[0];

  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-3 sm:px-8 pt-3 sm:pt-5 pointer-events-none">
      <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand mark with profile avatar */}
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3 pl-1.5 pr-3 sm:pl-2 sm:pr-4 py-1.5 rounded-full bg-black/60 backdrop-blur-xl border border-white/10 shrink-0">
          <div className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden ring-2 ring-cyan-400/60 shadow-[0_0_16px_rgba(0,229,255,0.4)] shrink-0">
            <img
              src="/profile.jpg"
              alt="Dilux Antany"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="leading-none">
            <span className="font-display font-bold text-[11px] sm:text-sm tracking-[0.05em] sm:tracking-[0.06em] text-white block uppercase whitespace-nowrap">
              Dilux Antany
            </span>
            <span className="font-mono text-[9px] tracking-[0.18em] text-zinc-400 hidden sm:block mt-0.5">
              EDIT · GRADE · MOTION
            </span>
          </div>
        </div>

        {/* Center active stage indicator pill (desktop) */}
        <div className="hidden lg:flex items-center gap-2.5 px-4 py-2 rounded-full bg-black/45 backdrop-blur-xl border border-white/10">
          <span
            className="w-2 h-2 rounded-full transition-colors duration-300"
            style={{
              backgroundColor: activeStop.accentHex,
              boxShadow: `0 0 10px ${activeStop.accentHex}`,
            }}
          />
          <span className="font-mono text-[10px] tracking-[0.2em] text-zinc-200 uppercase">
            {activeStop.name}
          </span>
          <span className="text-white/20">|</span>
          <span className="font-mono text-[10px] tracking-[0.16em] text-zinc-400">
            {activeStop.timecode}
          </span>
        </div>

        {/* Right controls: Sound SFX + Projects + Disciplines + Book CTA */}
        <div className="pointer-events-auto flex items-center gap-2">
          <SoundToggle />

          <Link
            href="/projects"
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-black/55 backdrop-blur-xl border border-cyan-400/25 text-zinc-100 font-mono text-[10px] sm:text-[11px] tracking-[0.1em] transition-all hover:border-cyan-300/60 hover:bg-cyan-500/15"
          >
            <Clapperboard className="w-3.5 h-3.5 text-cyan-300" />
            <span>Projects</span>
          </Link>

          <button
            type="button"
            onClick={onOpenDisciplines}
            className="hidden sm:inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-black/55 backdrop-blur-xl border border-violet-400/25 text-zinc-100 font-mono text-[10px] sm:text-[11px] tracking-[0.1em] transition-all hover:border-violet-300/60 hover:bg-violet-500/15"
          >
            <Grid2x2 className="w-3.5 h-3.5 text-violet-300" />
            <span>Disciplines</span>
          </button>

          <button
            type="button"
            onClick={onOpenBooking}
            className="hidden sm:inline-flex items-center px-4 py-2 rounded-full bg-white text-black font-semibold text-[11px] tracking-[0.12em] uppercase transition-all hover:bg-violet-200 hover:shadow-[0_0_20px_rgba(167,139,250,0.45)]"
          >
            Book a Cut
          </button>
        </div>
      </div>
    </header>
  );
}
