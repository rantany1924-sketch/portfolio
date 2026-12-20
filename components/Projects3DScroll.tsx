'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, ArrowUpRight, Film, Sparkles } from 'lucide-react';
import { FEATURED_PROJECTS } from '@/lib/projectsData';
import ProjectArtwork from './ProjectArtwork';

interface Projects3DScrollProps {
  onOpenShowreel: () => void;
}

export default function Projects3DScroll({ onOpenShowreel }: Projects3DScrollProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const smoothProgressRef = useRef(0);
  const [activeIdx, setActiveIdx] = useState(0);
  const lastActiveRef = useRef(0);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const track = trackRef.current;
      if (track) {
        const rect = track.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - window.innerHeight);
        const raw = Math.max(0, Math.min(1, -rect.top / scrollable));

        smoothProgressRef.current += (raw - smoothProgressRef.current) * 0.12;
        const p = smoothProgressRef.current;

        const maxIndex = FEATURED_PROJECTS.length - 1;
        const activeFloat = p * maxIndex;
        const nearestIdx = Math.max(0, Math.min(maxIndex, Math.round(activeFloat)));

        const vw = window.innerWidth;
        const spacing = vw < 640 ? vw * 0.82 : vw < 1024 ? 460 : 540;

        cardRefs.current.forEach((card, i) => {
          if (!card) return;
          const delta = i - activeFloat;
          const absD = Math.abs(delta);

          const tx = delta * spacing;
          const tz = 90 - Math.min(2.6, absD) * 145;
          const rotY = Math.max(-34, Math.min(34, -delta * 20));
          const rotX = Math.min(6, absD * 1.8);
          const scale = Math.max(0.76, 1.04 - absD * 0.14);
          const opacity = Math.max(0.18, 1 - Math.max(0, absD - 0.15) * 0.42);
          const zIndex = Math.round(40 - absD * 10);

          card.style.transform = `translate3d(calc(-50% + ${tx.toFixed(1)}px), -50%, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
          card.style.opacity = opacity.toFixed(3);
          card.style.zIndex = String(zIndex);
          card.style.pointerEvents = absD < 0.75 ? 'auto' : 'none';
        });

        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${(p * 100).toFixed(2)}%`;
          progressBarRef.current.style.background = `linear-gradient(90deg, #00E5FF, ${FEATURED_PROJECTS[nearestIdx].accentHex})`;
        }

        if (counterRef.current) {
          counterRef.current.textContent = `${String(nearestIdx + 1).padStart(2, '0')} / ${String(FEATURED_PROJECTS.length).padStart(2, '0')}`;
        }

        if (glowRef.current) {
          glowRef.current.style.backgroundColor = FEATURED_PROJECTS[nearestIdx].accentHex;
        }

        if (lastActiveRef.current !== nearestIdx) {
          lastActiveRef.current = nearestIdx;
          setActiveIdx(nearestIdx);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const activeProject = FEATURED_PROJECTS[activeIdx];

  return (
    <section
      id="projects-3d"
      ref={trackRef}
      className="relative h-[280vh] w-full bg-[#05060A] border-t border-white/10"
      aria-label="Featured Sample Projects 3D Reel"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between pt-20 pb-20 sm:py-24">
        <div
          ref={glowRef}
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[360px] rounded-full blur-[140px] opacity-25 transition-colors duration-500"
          style={{ backgroundColor: activeProject.accentHex }}
        />

        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[34vh] opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            transform: 'perspective(460px) rotateX(68deg)',
            transformOrigin: 'center bottom',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)',
          }}
        />

        {/* Clean Top Header Row */}
        <div className="relative z-20 max-w-7xl w-full mx-auto px-6 sm:px-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/15 bg-black/50 backdrop-blur-md">
              <Sparkles className="w-3 h-3 text-cyan-300" />
              <span className="font-mono text-[10px] tracking-[0.22em] text-zinc-200 uppercase">
                Selected Samples
              </span>
            </div>
            <h2 className="font-display font-extrabold text-[clamp(1.85rem,4vw,3.1rem)] leading-[0.98] tracking-[-0.03em] text-white">
              Featured Cuts
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 font-mono text-xs tracking-[0.14em] sm:tracking-[0.16em]">
            <span className="hidden md:inline-flex items-center gap-1.5 text-zinc-400">
              <ArrowLeftRight className="w-3.5 h-3.5 text-cyan-300" />
              Scroll to slide
            </span>
            <span
              ref={counterRef}
              className="px-3 py-1.5 rounded-full border border-white/15 bg-black/60 text-white tabular-nums"
            >
              01 / 04
            </span>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-black font-semibold text-[11px] tracking-[0.12em] uppercase transition hover:bg-cyan-200"
            >
              All Projects
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Center 3D Perspective Side-Scroll Stage */}
        <div
          className="relative z-10 flex-1 w-full my-2"
          style={{
            perspective: '1350px',
            perspectiveOrigin: '50% 48%',
          }}
        >
          <div className="relative w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
            {FEATURED_PROJECTS.map((project, i) => (
              <button
                key={project.id}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                type="button"
                onClick={onOpenShowreel}
                className="group absolute left-1/2 top-1/2 w-[84vw] max-w-[490px] text-left rounded-3xl p-4 sm:p-5 glass-hud border transition-colors duration-300 will-change-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                style={{
                  borderColor:
                    i === activeIdx
                      ? `${project.accentHex}90`
                      : 'rgba(255,255,255,0.12)',
                  boxShadow:
                    i === activeIdx
                      ? `0 32px 90px -24px ${project.accentHex}66, inset 0 1px 0 rgba(255,255,255,0.15)`
                      : '0 20px 50px -24px rgba(0,0,0,0.8)',
                }}
              >
                <ProjectArtwork project={project} />

                <div className="pt-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono text-[10px] tracking-[0.2em] uppercase"
                      style={{ color: project.accentHex }}
                    >
                      {project.index} · {project.category}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-zinc-400">
                      <Film className="w-3 h-3" />
                      {project.tool}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-xl sm:text-2xl text-white tracking-[-0.015em]">
                    {project.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-zinc-300/85 leading-relaxed line-clamp-2">
                    {project.summary}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Minimal Horizontal Scrub Progress Bar (no cluttered project buttons!) */}
        <div className="relative z-20 max-w-md w-full mx-auto px-6">
          <div className="h-[2px] w-full rounded-full bg-white/15 overflow-hidden">
            <div ref={progressBarRef} className="h-full rounded-full" style={{ width: '0%' }} />
          </div>
        </div>
      </div>
    </section>
  );
}
