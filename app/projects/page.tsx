'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowUpRight, Film, X } from 'lucide-react';
import {
  ALL_PROJECTS,
  PROJECT_CATEGORIES,
  type ProjectCategory,
  type ProjectItem,
} from '@/lib/projectsData';
import ProjectArtwork from '@/components/ProjectArtwork';
import ShowreelModal from '@/components/ShowreelModal';

export default function ProjectsPage() {
  const [category, setCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [modalMode, setModalMode] = useState<'showreel' | 'booking' | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const rowRefs = useRef<(HTMLElement | null)[]>([]);
  const glowRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const lastActiveRef = useRef(-1);

  const filtered =
    category === 'All'
      ? ALL_PROJECTS
      : ALL_PROJECTS.filter((p) => p.category === category);

  // Reset refs array length when filter changes
  useEffect(() => {
    rowRefs.current = rowRefs.current.slice(0, filtered.length);
    setActiveIndex(0);
    lastActiveRef.current = 0;
  }, [filtered.length, category]);

  // Continuous 3D scroll-driven depth, tilt & spotlight engine
  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const vh = window.innerHeight;
      const centerY = vh * 0.5;
      let nearestIdx = 0;
      let nearestDist = Infinity;

      rowRefs.current.forEach((el, i) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const cardCenter = rect.top + rect.height * 0.5;
        // Normalized offset from viewport center: -1 (above) -> 0 (center) -> +1 (below)
        const norm = (cardCenter - centerY) / (vh * 0.72);
        const clamped = Math.max(-1.4, Math.min(1.4, norm));
        const absN = Math.abs(clamped);

        const dist = Math.abs(cardCenter - centerY);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearestIdx = i;
        }

        const dir = i % 2 === 0 ? 1 : -1;
        const rotX = -clamped * 16;
        const rotY = clamped * 11 * dir;
        const tz = 48 - Math.min(1.3, absN) * 140;
        const tx = Math.pow(Math.min(1.2, absN), 1.3) * 32 * dir;
        const scale = Math.max(0.82, 1.03 - absN * 0.14);
        const opacity = Math.max(0.24, 1 - Math.max(0, absN - 0.22) * 0.62);

        el.style.transform = `perspective(1400px) translate3d(${tx.toFixed(1)}px, 0, ${tz.toFixed(1)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
      });

      const activeProj = filtered[nearestIdx] ?? filtered[0];
      if (glowRef.current && activeProj) {
        glowRef.current.style.backgroundColor = activeProj.accentHex;
      }

      if (counterRef.current && filtered.length > 0) {
        counterRef.current.textContent = `${String(nearestIdx + 1).padStart(2, '0')} / ${String(filtered.length).padStart(2, '0')}`;
        if (activeProj) {
          counterRef.current.style.color = activeProj.accentHex;
        }
      }

      if (railFillRef.current) {
        const docScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const pagePct = Math.max(0, Math.min(1, window.scrollY / docScroll));
        railFillRef.current.style.height = `${(pagePct * 100).toFixed(2)}%`;
        if (activeProj) {
          railFillRef.current.style.background = `linear-gradient(180deg, #00E5FF, ${activeProj.accentHex})`;
        }
      }

      if (lastActiveRef.current !== nearestIdx) {
        lastActiveRef.current = nearestIdx;
        setActiveIndex(nearestIdx);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [filtered]);

  const jumpToRow = (index: number) => {
    const el = rowRefs.current[index];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const activeColor = filtered[activeIndex]?.accentHex ?? '#00E5FF';

  return (
    <main className="min-h-screen bg-obsidian text-zinc-100 relative">
      {/* Fixed 3D atmospheric background spotlight shifting with active project */}
      <div
        ref={glowRef}
        className="pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[420px] rounded-full blur-[160px] opacity-20 transition-colors duration-700"
        style={{ backgroundColor: activeColor }}
      />

      {/* Fixed subtle receding cinema tunnel grid */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 h-[38vh] opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.14) 1px, transparent 1px)',
          backgroundSize: '58px 58px',
          transform: 'perspective(480px) rotateX(68deg)',
          transformOrigin: 'center bottom',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)',
        }}
      />

      {/* Sticky minimalist top bar */}
      <header className="sticky top-0 z-40 px-4 sm:px-8 py-4 bg-[#06060A]/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-zinc-200 font-mono text-[11px] tracking-[0.12em] uppercase transition hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-cyan-300" />
            Home
          </Link>

          <div className="hidden sm:flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full overflow-hidden ring-2 ring-cyan-400/50">
              <img
                src="/profile.jpg"
                alt="Dilux Antany"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <span className="font-display font-bold text-xs tracking-[0.08em] text-white uppercase">
              Dilux Antany
            </span>
          </div>

          <button
            type="button"
            onClick={() => setModalMode('booking')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-black font-semibold text-[11px] tracking-[0.12em] uppercase transition hover:bg-cyan-200"
          >
            Book a Cut
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Fixed right-edge 3D scroll index rail */}
      <aside
        aria-label="Project scroll navigation"
        className="hidden lg:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3"
      >
        <span
          ref={counterRef}
          className="font-mono text-[11px] font-semibold tracking-[0.16em] tabular-nums transition-colors"
          style={{ color: activeColor }}
        >
          01 / {String(filtered.length).padStart(2, '0')}
        </span>

        <div className="relative flex items-center gap-3">
          <div className="flex flex-col gap-3 items-end">
            {filtered.map((proj, idx) => {
              const isAct = idx === activeIndex;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => jumpToRow(idx)}
                  className="group flex items-center gap-2 cursor-pointer focus:outline-none"
                  title={proj.title}
                >
                  <span
                    className="font-mono text-[9px] tracking-[0.14em] transition-colors"
                    style={{
                      color: isAct ? '#FFFFFF' : 'rgba(255,255,255,0.34)',
                    }}
                  >
                    {proj.index}
                  </span>
                  <span
                    className="w-2 h-2 rounded-full transition-all duration-300"
                    style={{
                      backgroundColor: isAct
                        ? proj.accentHex
                        : 'rgba(255,255,255,0.24)',
                      transform: isAct ? 'scale(1.4)' : 'scale(1)',
                      boxShadow: isAct ? `0 0 10px ${proj.accentHex}` : 'none',
                    }}
                  />
                </button>
              );
            })}
          </div>

          <div className="relative w-[2px] h-40 rounded-full bg-white/15 overflow-hidden">
            <div ref={railFillRef} className="w-full rounded-full" style={{ height: '0%' }} />
          </div>
        </div>
      </aside>

      <div className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 pt-14 sm:pt-20 pb-28 space-y-12">
        {/* Page Heading */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-3 max-w-3xl">
            <span className="font-mono text-[11px] tracking-[0.22em] text-cyan-300 uppercase">
              3D Archive · 2025–2026
            </span>
            <h1 className="font-display font-extrabold text-[clamp(2.6rem,6.4vw,5.2rem)] leading-[0.92] tracking-[-0.03em] text-white">
              All Projects
            </h1>
            <p className="text-sm sm:text-base text-zinc-300/90 max-w-xl leading-relaxed">
              Scroll through every commercial, music film, color grade, title sequence,
              trailer, and documentary crafted by Dilux Antany.
            </p>
          </div>

          <button
            type="button"
            onClick={() => jumpToRow(0)}
            className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-zinc-300 uppercase hover:text-cyan-300 transition shrink-0"
          >
            Scroll into 3D archive
            <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
          </button>
        </section>

        {/* Category Filter Pills (horizontal swipe row on mobile) */}
        <nav
          aria-label="Filter projects by category"
          className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-1 -mx-6 px-6 sm:mx-0 sm:px-0"
        >
          {PROJECT_CATEGORIES.map((cat) => {
            const isActive = cat === category;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className="shrink-0 px-4 py-2 rounded-full font-mono text-[11px] tracking-[0.12em] uppercase border transition-all"
                style={{
                  borderColor: isActive ? '#00E5FF' : 'rgba(255,255,255,0.14)',
                  backgroundColor: isActive
                    ? 'rgba(0,229,255,0.16)'
                    : 'rgba(255,255,255,0.03)',
                  color: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.65)',
                }}
              >
                {cat}
              </button>
            );
          })}
        </nav>

        {/* 3D Depth Scroll Alternating Showcase Deck */}
        <section
          className="space-y-16 sm:space-y-24 pt-6 pb-10"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {filtered.map((project, idx) => {
            const isReversed = idx % 2 === 1;
            const isActive = idx === activeIndex;
            return (
              <article
                key={project.id}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                onClick={() => setSelectedProject(project)}
                className="group glass-hud rounded-3xl p-5 sm:p-7 border transition-colors duration-300 cursor-pointer will-change-transform"
                style={{
                  borderColor: isActive
                    ? `${project.accentHex}88`
                    : 'rgba(255,255,255,0.1)',
                  boxShadow: isActive
                    ? `0 36px 96px -28px ${project.accentHex}58, inset 0 1px 0 rgba(255,255,255,0.16)`
                    : '0 22px 54px -26px rgba(0,0,0,0.8)',
                }}
              >
                <div
                  className={`grid lg:grid-cols-[1.25fr_1fr] gap-6 sm:gap-9 items-center ${
                    isReversed ? 'lg:[&>*:first-child]:order-2' : ''
                  }`}
                >
                  <ProjectArtwork project={project} />

                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono text-[10px] tracking-[0.22em] uppercase"
                        style={{ color: project.accentHex }}
                      >
                        {project.index} · {project.category}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-zinc-400">
                        <Film className="w-3 h-3" />
                        {project.tool}
                      </span>
                    </div>

                    <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-white tracking-[-0.02em] leading-[1.04]">
                      {project.title}
                    </h2>

                    <p className="text-sm sm:text-[15px] text-zinc-300/90 leading-relaxed">
                      {project.summary}
                    </p>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10 font-mono">
                      <div>
                        <span className="text-[9px] tracking-[0.18em] text-zinc-500 block">
                          CLIENT
                        </span>
                        <span className="text-xs text-zinc-200 mt-0.5 block">
                          {project.client}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] tracking-[0.18em] text-zinc-500 block">
                          ROLE
                        </span>
                        <span className="text-xs text-zinc-200 mt-0.5 block">
                          {project.role}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex flex-wrap gap-1.5">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-md font-mono text-[10px] bg-white/[0.05] border border-white/10 text-zinc-200"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <span
                        className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.16em] uppercase"
                        style={{ color: project.accentHex }}
                      >
                        Inspect
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* Bottom CTA */}
        <section className="pt-12 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <p className="font-mono text-[10px] tracking-[0.22em] text-cyan-300 uppercase">
              Have Raw Footage Ready?
            </p>
            <h3 className="font-display font-bold text-2xl sm:text-3xl text-white">
              Let’s build your next release.
            </h3>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setModalMode('booking')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-black font-semibold text-xs tracking-[0.14em] uppercase hover:bg-cyan-200 transition"
            >
              Book a Cut
              <ArrowUpRight className="w-4 h-4" />
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/20 bg-white/5 text-white font-semibold text-xs tracking-[0.14em] uppercase hover:bg-white/10 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to 3D Tunnel
            </Link>
          </div>
        </section>
      </div>

      {/* Project Detail Quick-View Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            data-modal="true"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-xl"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-hud w-full max-w-2xl rounded-3xl overflow-hidden p-5 sm:p-7 space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span
                    className="font-mono text-[10px] tracking-[0.2em] uppercase"
                    style={{ color: selectedProject.accentHex }}
                  >
                    {selectedProject.index} · {selectedProject.category} ·{' '}
                    {selectedProject.year}
                  </span>
                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
                    {selectedProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="w-9 h-9 rounded-full flex items-center justify-center bg-white/5 border border-white/10 text-zinc-300 hover:bg-white/15 hover:text-white shrink-0"
                  aria-label="Close project detail"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <ProjectArtwork project={selectedProject} />

              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                {selectedProject.summary}
              </p>

              <div className="grid grid-cols-3 gap-4 py-4 border-y border-white/10 font-mono">
                <div>
                  <span className="text-[9px] tracking-[0.18em] text-zinc-500 block">
                    CLIENT
                  </span>
                  <span className="text-xs text-white mt-0.5 block">
                    {selectedProject.client}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] tracking-[0.18em] text-zinc-500 block">
                    SOFTWARE
                  </span>
                  <span className="text-xs text-white mt-0.5 block">
                    {selectedProject.tool}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] tracking-[0.18em] text-zinc-500 block">
                    SPEC
                  </span>
                  <span className="text-xs text-white mt-0.5 block">
                    {selectedProject.aspect} · {selectedProject.duration}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {selectedProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-md font-mono text-[10px] bg-white/[0.06] border border-white/10 text-zinc-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProject(null);
                    setModalMode('booking');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black font-semibold text-xs tracking-[0.12em] uppercase hover:bg-cyan-200 transition"
                >
                  Commission Similar Cut
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ShowreelModal mode={modalMode} onClose={() => setModalMode(null)} />
    </main>
  );
}
