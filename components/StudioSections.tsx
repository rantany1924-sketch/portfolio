'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  AudioLines,
  Clapperboard,
  Film,
  Layers,
  Palette,
  Radio,
  Scissors,
  Sparkles,
  Volume2,
  Wand2,
} from 'lucide-react';

interface CraftLayer {
  id: string;
  num: string;
  label: string;
  shortTag: string;
  focalSpec: string;
  description: string;
  color: string;
  angle: number;
  icon: typeof Clapperboard;
}

const CRAFT_LAYERS: CraftLayer[] = [
  {
    id: 'footage',
    num: '01',
    label: 'Raw Footage',
    shortTag: '4K / 8K · LOG · SELECTS',
    focalSpec: '35MM · T1.5',
    description:
      'Camera originals distilled into crisp story beats with seamless match cuts and kinetic speed ramps.',
    color: '#9999FF',
    angle: 0,
    icon: Clapperboard,
  },
  {
    id: 'audio',
    num: '02',
    label: 'Sound & Score',
    shortTag: 'STEMS · SFX · BEAT GRID',
    focalSpec: '124 BPM · -14 LUFS',
    description:
      'Dialogue isolation, sub-bass impacts, and risers locked tightly to the sub-frame before picture lock.',
    color: '#00E5FF',
    angle: 90,
    icon: AudioLines,
  },
  {
    id: 'story',
    num: '03',
    label: 'Story & Pacing',
    shortTag: 'HOOK · TENSION · ARC',
    focalSpec: '0–3S HOOK · 24FPS',
    description:
      'Three-act rhythm engineered with intentional pauses and payoffs that stop mid-video drop-off.',
    color: '#3B82F6',
    angle: 180,
    icon: Activity,
  },
  {
    id: 'refs',
    num: '04',
    label: 'Color & Look Dev',
    shortTag: 'ACEScct · HALATION · GRAIN',
    focalSpec: 'HDR10+ · 2383 LUT',
    description:
      'Film stock emulation, sculpted skin tones, and deep shadow roll-off calibrated for cinema screens.',
    color: '#C084FC',
    angle: 270,
    icon: Palette,
  },
];

const OUTCOME_NUMBERS = [
  { stat: '92%', label: 'Viewer Retention', sub: 'Beat-synced pattern interrupts', color: '#00E5FF' },
  { stat: 'HDR', label: 'Filmic Identity', sub: 'ACEScct & 35mm print tone', color: '#FF6B6B' },
  { stat: '4K+', label: 'Multi-Format Master', sub: '16:9 · 9:16 · Broadcast QC', color: '#C084FC' },
];

interface DisciplineItem {
  num: string;
  id: string;
  title: string;
  toolTag: string;
  summary: string;
  deliverables: string[];
  metric: string;
  color: string;
  icon: typeof Scissors;
}

const SIX_DISCIPLINES: DisciplineItem[] = [
  {
    num: '01',
    id: 'assembly',
    title: 'Offline Assembly & Pacing',
    toolTag: 'PREMIERE PRO',
    summary:
      'Turns raw dailies into tight narrative momentum — every cut synced to breath, impulse, and beat.',
    deliverables: ['Story-first assembly', 'Beat-locked music sync', '0–3s hook tuning'],
    metric: 'SUB-FRAME',
    color: '#9999FF',
    icon: Scissors,
  },
  {
    num: '02',
    id: 'color',
    title: 'Look Dev & Color Grading',
    toolTag: 'DAVINCI RESOLVE',
    summary:
      'Signature cinematic palettes with balanced skin tones, halation, grain, and 2383 film emulation.',
    deliverables: ['ACEScct pipeline', 'Serial + parallel nodes', 'Print LUT dev'],
    metric: 'HDR10+ · REC.709',
    color: '#00E5FF',
    icon: Palette,
  },
  {
    num: '03',
    id: 'motion',
    title: 'Motion Design & Cleanups',
    toolTag: 'AFTER EFFECTS',
    summary:
      'Kinetic titles, custom bezier graph easing, planar tracking, and invisible paintouts that stay seamless.',
    deliverables: ['Custom easy-ease curves', 'Kinetic typography', 'Roto & cleanups'],
    metric: '32-BPC LINEAR',
    color: '#3B82F6',
    icon: Wand2,
  },
  {
    num: '04',
    id: 'broadcast',
    title: 'Long-Form & Broadcast Finish',
    toolTag: 'AVID MEDIA COMPOSER',
    summary:
      'Battle-tested multi-reel editorial pipelines with shared storage turnovers and strict broadcast QC.',
    deliverables: ['Multi-reel workflow', 'AAF / EDL / XML turnovers', 'EBU R128 QC'],
    metric: 'NEXIS · IMF',
    color: '#C084FC',
    icon: Radio,
  },
  {
    num: '05',
    id: 'sound',
    title: 'Sound Design & Rhythm Mix',
    toolTag: 'FAIRLIGHT · AU',
    summary:
      'Impacts, risers, room tone, and crisp dialogue mastering that give every visual cut real weight.',
    deliverables: ['SFX layering', 'Dialogue cleanup', 'Loudness-matched stems'],
    metric: '-14.0 LUFS',
    color: '#FBBF24',
    icon: Volume2,
  },
  {
    num: '06',
    id: 'mastering',
    title: 'Cutdowns & Master Delivery',
    toolTag: 'END-TO-END QC',
    summary:
      'Aspect-ratio reframing, captions, archival masters, and clean deliverables built for every screen.',
    deliverables: ['16:9 / 9:16 / 1:1', 'ProRes 4444 & H.265', 'Frame-checked export'],
    metric: 'ZERO-DROP QC',
    color: '#34D399',
    icon: Layers,
  },
];

interface StudioSectionsProps {
  onOpenBooking: () => void;
  onOpenShowreel: () => void;
}

export default function StudioSections({
  onOpenBooking,
  onOpenShowreel,
}: StudioSectionsProps) {
  const [activeLayerId, setActiveLayerId] = useState<string>('footage');
  const [activeDiscipline, setActiveDiscipline] = useState<string>('assembly');
  const lensRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ rx: 0, ry: 0 });
  const currentRef = useRef({ rx: 0, ry: 0 });

  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const c = currentRef.current;
      const p = pointerRef.current;
      c.rx += (p.rx - c.rx) * 0.1;
      c.ry += (p.ry - c.ry) * 0.1;
      if (lensRef.current) {
        lensRef.current.style.transform = `perspective(1200px) rotateX(${c.rx.toFixed(2)}deg) rotateY(${c.ry.toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleLensMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
    const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
    pointerRef.current.rx = -ny * 18;
    pointerRef.current.ry = nx * 18;
  };

  const handleLensLeave = () => {
    pointerRef.current.rx = 0;
    pointerRef.current.ry = 0;
  };

  const activeLayer =
    CRAFT_LAYERS.find((l) => l.id === activeLayerId) ?? CRAFT_LAYERS[0];
  const ActiveIcon = activeLayer.icon;

  return (
    <div className="space-y-28 sm:space-y-36">
      {/* ============================================================
          SECTION 1: "WHERE EVERY CUT COMES FROM"
          Luxury Cinema Lens Dial + Open Editorial Index Split
         ============================================================ */}
      <section id="signal-flow" className="relative space-y-16">
        <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-12 lg:gap-16 items-center">
          {/* LEFT: Interactive 3D Rotating Cinema Lens Aperture */}
          <div
            className="relative flex flex-col items-center justify-center py-6"
            onMouseMove={handleLensMove}
            onMouseLeave={handleLensLeave}
          >
            {/* Dynamic ambient aura behind lens */}
            <div
              className="pointer-events-none absolute w-[360px] h-[360px] rounded-full blur-[120px] opacity-30 transition-colors duration-700"
              style={{ backgroundColor: activeLayer.color }}
            />

            <div
              ref={lensRef}
              className="relative w-[256px] h-[256px] sm:w-[370px] sm:h-[370px] flex items-center justify-center will-change-transform"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Outer calibrated lens barrel ring with tick marks */}
              <div
                className="absolute inset-0 rounded-full border border-white/15 transition-transform duration-700 ease-out"
                style={{
                  transform: `translateZ(8px) rotate(${activeLayer.angle}deg)`,
                  boxShadow: `0 0 80px -24px ${activeLayer.color}66, inset 0 0 40px rgba(0,0,0,0.9)`,
                  background:
                    'radial-gradient(circle, rgba(16,18,28,0.45) 56%, rgba(6,7,12,0.95) 100%)',
                }}
              >
                {Array.from({ length: 24 }).map((_, i) => (
                  <span
                    key={i}
                    className="absolute left-1/2 top-0 origin-[50%_128px] sm:origin-[50%_185px] -translate-x-1/2"
                    style={{
                      width: i % 6 === 0 ? '2px' : '1px',
                      height: i % 6 === 0 ? '14px' : '7px',
                      backgroundColor:
                        i === 0 ? activeLayer.color : 'rgba(255,255,255,0.28)',
                      transform: `translateX(-50%) rotate(${i * 15}deg)`,
                    }}
                  />
                ))}
              </div>

              {/* Inner glowing accent arc ring */}
              <div
                className="absolute inset-6 sm:inset-7 rounded-full p-[2px] transition-all duration-700 ease-out"
                style={{
                  transform: `translateZ(28px) rotate(${-activeLayer.angle * 0.75}deg)`,
                  background: `conic-gradient(from 0deg, ${activeLayer.color}, transparent 42%, ${activeLayer.color}55 72%, transparent 92%, ${activeLayer.color})`,
                }}
              >
                <div className="w-full h-full rounded-full bg-[#06060B]/95" />
              </div>

              {/* Degree micro ring */}
              <div
                className="absolute inset-11 sm:inset-14 rounded-full border border-dashed border-white/15"
                style={{ transform: 'translateZ(42px)' }}
              />

              {/* Central floating optical core */}
              <div
                className="relative w-36 h-36 sm:w-52 sm:h-52 rounded-full flex flex-col items-center justify-center text-center border border-white/15 bg-gradient-to-b from-[#131524] to-[#07080F] px-4 sm:px-6 transition-all duration-500"
                style={{
                  transform: 'translateZ(68px)',
                  boxShadow: `0 28px 70px -18px ${activeLayer.color}88, inset 0 1px 0 rgba(255,255,255,0.2)`,
                }}
              >
                <div
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center mb-1.5 sm:mb-2 transition-colors duration-300"
                  style={{
                    backgroundColor: `${activeLayer.color}20`,
                    color: activeLayer.color,
                  }}
                >
                  <ActiveIcon className="w-4 h-4" />
                </div>

                <span
                  className="font-display font-extrabold text-4xl sm:text-6xl leading-none tracking-tight transition-colors duration-300"
                  style={{ color: activeLayer.color }}
                >
                  {activeLayer.num}
                </span>

                <span className="font-mono text-[8px] sm:text-[9px] tracking-[0.18em] sm:tracking-[0.22em] text-zinc-400 uppercase mt-2 sm:mt-2.5">
                  {activeLayer.focalSpec}
                </span>
              </div>
            </div>

            <div className="mt-8 font-mono text-[10px] tracking-[0.26em] text-zinc-500 uppercase">
              Move cursor to tilt lens · Click stage to rotate
            </div>
          </div>

          {/* RIGHT: Monumental Title + 4 Open Interactive Hairline Stages */}
          <div className="space-y-8">
            <div className="space-y-3">
              <span className="font-mono text-[10px] tracking-[0.26em] text-cyan-300 uppercase">
                Where Every Cut Comes From
              </span>
              <h2 className="font-display font-extrabold text-[clamp(2.3rem,5vw,4.1rem)] leading-[0.94] tracking-[-0.035em] text-white">
                Four layers.
                <br />
                <span className="text-zinc-500">One sharp frame.</span>
              </h2>
            </div>

            <div className="border-t border-white/15">
              {CRAFT_LAYERS.map((layer) => {
                const isAct = layer.id === activeLayerId;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onMouseEnter={() => setActiveLayerId(layer.id)}
                    onClick={() => setActiveLayerId(layer.id)}
                    className="group relative w-full text-left border-b border-white/15 py-5 sm:py-6 flex items-start gap-5 transition-colors duration-300 focus:outline-none"
                  >
                    {/* Glowing active indicator line */}
                    <span
                      className="absolute left-0 top-0 bottom-0 w-[2px] transition-all duration-300"
                      style={{
                        backgroundColor: layer.color,
                        opacity: isAct ? 1 : 0,
                        boxShadow: isAct ? `0 0 14px ${layer.color}` : 'none',
                      }}
                    />

                    <span
                      className="font-mono text-xs font-semibold tracking-[0.18em] pt-1.5 pl-4 transition-colors duration-300"
                      style={{
                        color: isAct ? layer.color : 'rgba(255,255,255,0.28)',
                      }}
                    >
                      {layer.num}
                    </span>

                    <div className="flex-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-4">
                        <span
                          className="font-display font-bold text-xl sm:text-2xl tracking-[-0.015em] transition-colors duration-300"
                          style={{ color: isAct ? '#FFFFFF' : 'rgba(255,255,255,0.55)' }}
                        >
                          {layer.label}
                        </span>
                        <span
                          className="hidden sm:inline font-mono text-[9px] tracking-[0.2em] uppercase transition-colors"
                          style={{
                            color: isAct ? layer.color : 'rgba(255,255,255,0.28)',
                          }}
                        >
                          {layer.shortTag}
                        </span>
                      </div>

                      <p
                        className="text-sm leading-relaxed transition-all duration-300 max-w-lg"
                        style={{
                          color: isAct
                            ? 'rgba(228,228,231,0.92)'
                            : 'rgba(161,161,170,0.5)',
                        }}
                      >
                        {layer.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Clean Borderless Typographic Proof Strip */}
        <div className="grid sm:grid-cols-3 gap-8 pt-10 border-t border-white/12">
          {OUTCOME_NUMBERS.map((item) => (
            <div key={item.label} className="flex items-baseline gap-5">
              <span
                className="font-display font-extrabold text-4xl sm:text-5xl tracking-[-0.03em] leading-none"
                style={{ color: item.color }}
              >
                {item.stat}
              </span>
              <div>
                <div className="font-display font-bold text-base text-white">
                  {item.label}
                </div>
                <div className="font-mono text-[10px] tracking-[0.14em] text-zinc-500 uppercase mt-0.5">
                  {item.sub}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================
          SECTION 2: "SIX DISCIPLINES" — Editorial Hairline Rows
         ============================================================ */}
      <section id="six-disciplines" className="space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-violet-400/30 bg-violet-400/10">
              <Sparkles className="w-3 h-3 text-violet-300" />
              <span className="font-mono text-[10px] tracking-[0.22em] text-violet-200 uppercase">
                Six Disciplines
              </span>
            </div>
            <h2 className="font-display font-extrabold text-[clamp(2.2rem,5.2vw,4.2rem)] leading-[0.94] tracking-[-0.03em] text-white">
              Six disciplines.
              <br />
              <span className="text-zinc-500">One timeline. One editor.</span>
            </h2>
          </div>

          <p className="text-sm sm:text-base text-zinc-400 max-w-md leading-relaxed">
            Hire one focused discipline — or hand off the complete project from raw ingest
            through color, motion, sound mix, and final broadcast master.
          </p>
        </motion.div>

        <div className="border-t border-white/15">
          {SIX_DISCIPLINES.map((item, idx) => {
            const Icon = item.icon;
            const isActive = activeDiscipline === item.id;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.04 }}
                onMouseEnter={() => setActiveDiscipline(item.id)}
                onClick={() => setActiveDiscipline(item.id)}
                className="group relative border-b border-white/15 transition-colors duration-300 cursor-pointer"
                style={{
                  backgroundColor: isActive ? 'rgba(255,255,255,0.035)' : 'transparent',
                }}
              >
                <span
                  className="absolute left-0 top-0 bottom-0 w-[3px] transition-all duration-300"
                  style={{
                    backgroundColor: item.color,
                    opacity: isActive ? 1 : 0,
                    boxShadow: isActive ? `0 0 18px ${item.color}` : 'none',
                  }}
                />

                <div className="grid md:grid-cols-[84px_1.1fr_1.3fr_auto] gap-4 md:gap-8 items-center py-7 sm:py-9 px-4 sm:px-6 transition-transform duration-300 group-hover:translate-x-1">
                  <span
                    className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight transition-colors duration-300"
                    style={{ color: isActive ? item.color : 'rgba(255,255,255,0.22)' }}
                  >
                    {item.num}
                  </span>

                  <div className="space-y-1">
                    <span className="font-mono text-[10px] tracking-[0.22em] text-zinc-500 uppercase block">
                      {item.toolTag}
                    </span>
                    <h3 className="font-display font-bold text-xl sm:text-2xl text-white tracking-[-0.01em]">
                      {item.title}
                    </h3>
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-sm text-zinc-300/90 leading-relaxed">{item.summary}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {item.deliverables.map((d) => (
                        <span
                          key={d}
                          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-400"
                        >
                          <span
                            className="w-1 h-1 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex md:flex-col items-center md:items-end justify-between gap-2 shrink-0">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-300"
                      style={{
                        borderColor: isActive ? `${item.color}90` : 'rgba(255,255,255,0.14)',
                        backgroundColor: isActive ? `${item.color}1E` : 'transparent',
                        color: isActive ? item.color : 'rgba(255,255,255,0.55)',
                      }}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                    </div>
                    <span
                      className="font-mono text-[9px] tracking-[0.2em] uppercase"
                      style={{ color: isActive ? item.color : 'rgba(255,255,255,0.4)' }}
                    >
                      {item.metric}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Minimal Footer CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="pt-8 pb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-8"
        >
          <div className="space-y-2">
            <p className="font-mono text-[10px] tracking-[0.24em] text-cyan-300 uppercase">
              Direct Collaboration · Dilux Antany
            </p>
            <h3 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-[-0.02em]">
              Ready to lock your next cut?
            </h3>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onOpenBooking}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 text-black font-semibold text-xs tracking-[0.14em] uppercase hover:brightness-110 transition"
            >
              Book a Cut
              <ArrowUpRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenShowreel}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/20 bg-white/5 text-white font-semibold text-xs tracking-[0.14em] uppercase hover:bg-white/10 transition"
            >
              <Film className="w-3.5 h-3.5" />
              Watch Showreel
            </button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
