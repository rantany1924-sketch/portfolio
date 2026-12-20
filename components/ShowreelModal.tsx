'use client';

import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Pause, Play, Send, Volume2, X } from 'lucide-react';
import { TIMELINE_STOPS } from '@/lib/timelineData';

interface ShowreelModalProps {
  mode: 'showreel' | 'booking' | null;
  onClose: () => void;
}

const REEL_CHAPTERS = [
  { tc: '00:00', title: 'Apex — Global Launch Spot', tool: 'Premiere Pro', color: '#9999FF' },
  { tc: '00:24', title: 'Neon Drift — Music Film', tool: 'DaVinci Resolve', color: '#00E5FF' },
  { tc: '00:52', title: 'Monolith — Kinetic Title Seq', tool: 'After Effects', color: '#3B82F6' },
  { tc: '01:18', title: 'Nightshift — Feature Trailer', tool: 'Avid Media Composer', color: '#C084FC' },
];

export default function ShowreelModal({ mode, onClose }: ShowreelModalProps) {
  const [playing, setPlaying] = useState(true);
  const [activeChapter, setActiveChapter] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {mode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-xl"
          onClick={resetAndClose}
        >
          <motion.div
            data-modal="true"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-hud w-full max-w-2xl rounded-3xl overflow-hidden relative"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] text-zinc-400 uppercase">
                  {mode === 'showreel' ? 'MASTER REEL // 2026' : 'NEW PROJECT INQUIRY'}
                </p>
                <h3 className="font-display font-bold text-lg text-white">
                  {mode === 'showreel' ? 'Dilux Antany — Showreel' : 'Book a Cut'}
                </h3>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                className="w-9 h-9 rounded-full flex items-center justify-center bg-white/5 border border-white/10 text-zinc-300 hover:bg-white/15 hover:text-white transition"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {mode === 'showreel' ? (
              <div className="p-6 space-y-5">
                {/* Stylized procedural cinema viewport */}
                <div className="relative aspect-video rounded-2xl overflow-hidden border border-white/10 bg-[#07080F] flex flex-col justify-between p-5">
                  <div
                    className="absolute inset-0 opacity-45 transition-all duration-700"
                    style={{
                      background: `radial-gradient(circle at 30% 35%, ${REEL_CHAPTERS[activeChapter].color}55, transparent 58%), radial-gradient(circle at 75% 70%, #FF6B6B33, transparent 52%)`,
                    }}
                  />
                  <div className="relative flex items-center justify-between font-mono text-[10px] tracking-widest text-zinc-200/80">
                    <span>● PLAYBACK · 24FPS</span>
                    <span>{REEL_CHAPTERS[activeChapter].tc}:00 / 01:48:00</span>
                  </div>

                  <div className="relative text-center space-y-2">
                    <span
                      className="inline-block px-3 py-1 rounded-full font-mono text-[10px] tracking-[0.18em] uppercase border"
                      style={{
                        borderColor: `${REEL_CHAPTERS[activeChapter].color}80`,
                        color: REEL_CHAPTERS[activeChapter].color,
                        backgroundColor: 'rgba(0,0,0,0.45)',
                      }}
                    >
                      {REEL_CHAPTERS[activeChapter].tool}
                    </span>
                    <div className="font-display font-bold text-2xl sm:text-3xl text-white">
                      {REEL_CHAPTERS[activeChapter].title}
                    </div>
                  </div>

                  {/* Mini transport bar */}
                  <div className="relative space-y-2.5">
                    <div className="h-1 w-full rounded-full bg-white/15 overflow-hidden">
                      <motion.div
                        key={activeChapter}
                        initial={{ width: '10%' }}
                        animate={{ width: playing ? '100%' : '45%' }}
                        transition={{ duration: playing ? 8 : 0.4, ease: 'linear' }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: REEL_CHAPTERS[activeChapter].color }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-zinc-300">
                      <button
                        type="button"
                        onClick={() => setPlaying((p) => !p)}
                        className="inline-flex items-center gap-2 font-mono text-[11px] hover:text-white"
                      >
                        {playing ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-current" />
                        )}
                        {playing ? 'PAUSE' : 'PLAY'}
                      </button>
                      <div className="flex items-center gap-2 font-mono text-[10px] text-zinc-400">
                        <Volume2 className="w-3.5 h-3.5" />
                        STEREO · -14 LUFS
                      </div>
                    </div>
                  </div>
                </div>

                {/* Chapter selector */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {REEL_CHAPTERS.map((ch, idx) => (
                    <button
                      key={ch.tc}
                      type="button"
                      onClick={() => {
                        setActiveChapter(idx);
                        setPlaying(true);
                      }}
                      className="text-left p-2.5 rounded-xl border transition-all"
                      style={{
                        borderColor:
                          idx === activeChapter ? `${ch.color}90` : 'rgba(255,255,255,0.1)',
                        backgroundColor:
                          idx === activeChapter ? `${ch.color}18` : 'rgba(255,255,255,0.03)',
                      }}
                    >
                      <span className="font-mono text-[9px] text-zinc-400 block">{ch.tc}</span>
                      <span className="text-[11px] font-medium text-white line-clamp-1 mt-0.5">
                        {ch.tool}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : submitted ? (
              <div className="p-10 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h4 className="font-display font-bold text-2xl text-white">
                  Brief Locked In.
                </h4>
                <p className="text-sm text-zinc-300 max-w-sm mx-auto">
                  Thanks for reaching out. Expect a timeline estimate and availability window
                  within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="px-6 py-2.5 rounded-full bg-white text-black font-semibold text-xs tracking-wider uppercase"
                >
                  Back to Suite
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="font-mono text-[10px] tracking-[0.16em] text-zinc-400 uppercase">
                      Name
                    </span>
                    <input
                      required
                      type="text"
                      placeholder="Alex Mercer"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-400"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="font-mono text-[10px] tracking-[0.16em] text-zinc-400 uppercase">
                      Email
                    </span>
                    <input
                      required
                      type="email"
                      placeholder="alex@studio.film"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-400"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="font-mono text-[10px] tracking-[0.16em] text-zinc-400 uppercase">
                    Primary Workflow Stage
                  </span>
                  <select className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C14] border border-white/15 text-sm text-white focus:outline-none focus:border-violet-400">
                    {TIMELINE_STOPS.slice(1).map((stop) => (
                      <option key={stop.id} value={stop.id}>
                        {stop.name} — {stop.title}
                      </option>
                    ))}
                    <option value="full">Full End-to-End Post Pipeline</option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="font-mono text-[10px] tracking-[0.16em] text-zinc-400 uppercase">
                    Project Notes & Target Delivery
                  </span>
                  <textarea
                    required
                    rows={3}
                    placeholder="Runtime, footage format, deadline, and creative reference..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-400 resize-none"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-gradient-to-r from-violet-300 via-purple-400 to-fuchsia-400 text-black font-semibold text-xs tracking-[0.14em] uppercase hover:brightness-110 transition"
                >
                  Send Project Brief
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
