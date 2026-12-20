'use client';

import { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MoveHorizontal, Palette } from 'lucide-react';

interface GradePreset {
  id: string;
  name: string;
  lutTag: string;
  accent: string;
  /** CSS filter applied to simulate the graded master from the flat LOG source */
  filter: string;
  /** Subtle split-tone tint overlay */
  tint: string;
  description: string;
}

const GRADE_PRESETS: GradePreset[] = [
  {
    id: 'neon-teal',
    name: 'Cyan & Violet',
    lutTag: 'ACEScct → DLT_NEON.cube',
    accent: '#00E5FF',
    filter: 'contrast(1.22) saturate(1.32) brightness(0.98)',
    tint: 'linear-gradient(125deg, rgba(0,229,255,0.22), transparent 45%, rgba(168,85,247,0.26))',
    description: 'Clean skin separation with electric cyan shadows and deep violet roll-off.',
  },
  {
    id: 'kodak-2383',
    name: 'Kodak 2383',
    lutTag: 'PRINT EMULATION · D60',
    accent: '#FBBF24',
    filter: 'contrast(1.26) saturate(1.18) sepia(0.24) brightness(0.97)',
    tint: 'linear-gradient(145deg, rgba(251,191,36,0.22), transparent 50%, rgba(255,107,107,0.18))',
    description: 'Warm tungsten highlights, rich analog film curve, and soft highlight halation.',
  },
  {
    id: 'noir',
    name: 'Cinema Noir',
    lutTag: 'HIGH-CONTRAST MONO',
    accent: '#E4E4E7',
    filter: 'grayscale(1) contrast(1.48) brightness(0.95)',
    tint: 'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.08), rgba(0,0,0,0.45))',
    description: 'Sculpted theatrical black-and-white contrast with punchy silver-halide grain.',
  },
  {
    id: 'cyber-coral',
    name: 'Teal & Coral',
    lutTag: 'HOLLYWOOD SPLIT-TONE',
    accent: '#FF6B6B',
    filter: 'contrast(1.24) saturate(1.28) hue-rotate(-8deg)',
    tint: 'linear-gradient(135deg, rgba(0,229,255,0.26), transparent 52%, rgba(255,107,107,0.28))',
    description: 'Classic blockbuster complementary push separating warm subject skin from cool depth.',
  },
];

export default function ColorGradeSlider() {
  const [split, setSplit] = useState(52);
  const [presetId, setPresetId] = useState<string>(GRADE_PRESETS[0].id);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const preset =
    GRADE_PRESETS.find((p) => p.id === presetId) ?? GRADE_PRESETS[0];

  const updateSplitFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setSplit(Math.max(4, Math.min(96, pct)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <section id="color-grade" className="relative space-y-10">
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55 }}
        className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
      >
        <div className="space-y-3 max-w-2xl">
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border bg-black/40"
            style={{
              borderColor: `${preset.accent}55`,
              color: preset.accent,
            }}
          >
            <Palette className="w-3 h-3" />
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase">
              Interactive Look Lab · Drag to Compare
            </span>
          </div>
          <h2 className="font-display font-extrabold text-[clamp(2.1rem,5vw,3.9rem)] leading-[0.95] tracking-[-0.03em] text-white">
            From flat LOG to
            <br />
            <span style={{ color: preset.accent }} className="transition-colors duration-300">
              cinema grade.
            </span>
          </h2>
        </div>

        {/* Look Preset Switcher */}
        <div className="flex flex-wrap gap-2">
          {GRADE_PRESETS.map((p) => {
            const isAct = p.id === presetId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPresetId(p.id)}
                className="px-3.5 py-2 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase border transition-all"
                style={{
                  borderColor: isAct ? p.accent : 'rgba(255,255,255,0.12)',
                  backgroundColor: isAct ? `${p.accent}22` : 'rgba(255,255,255,0.03)',
                  color: isAct ? '#FFFFFF' : 'rgba(255,255,255,0.6)',
                }}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Interactive Split-Screen Viewport */}
      <div className="grid lg:grid-cols-[1.45fr_0.55fr] gap-6 items-stretch">
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative aspect-[16/10] sm:aspect-[16/9] rounded-3xl overflow-hidden border border-white/15 bg-[#07080F] select-none touch-none shadow-[0_32px_90px_-30px_rgba(0,0,0,0.9)]"
        >
          {/* RIGHT / BASE LAYER: Graded Final Master */}
          <div className="absolute inset-0">
            <img
              src="/profile.jpg"
              alt="Graded cinema frame"
              draggable={false}
              className="w-full h-full object-cover object-center transition-all duration-300"
              style={{ filter: preset.filter }}
            />
            <div
              className="absolute inset-0 mix-blend-screen opacity-75 transition-all duration-500"
              style={{ background: preset.tint }}
            />
            {/* Subtle film grain overlay on graded side */}
            <div className="absolute inset-0 film-grain opacity-35 pointer-events-none" />
          </div>

          {/* LEFT / CLIPPED LAYER: Flat Desaturated S-Log3 Source */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
          >
            <img
              src="/profile.jpg"
              alt="Flat LOG raw frame"
              draggable={false}
              className="w-full h-full object-cover object-center"
              style={{ filter: 'saturate(0.28) contrast(0.66) brightness(1.06)' }}
            />
            <div className="absolute inset-0 bg-[#9EA7B3]/12 pointer-events-none" />
          </div>

          {/* Corner Labels */}
          <div className="pointer-events-none absolute top-4 left-4 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 font-mono text-[10px] tracking-[0.18em] text-zinc-200 uppercase">
            RAW · S-LOG3
          </div>
          <div
            className="pointer-events-none absolute top-4 right-4 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border font-mono text-[10px] tracking-[0.18em] uppercase"
            style={{ borderColor: `${preset.accent}80`, color: preset.accent }}
          >
            {preset.name}
          </div>

          {/* Vertical Draggable Divider Handle */}
          <div
            className="pointer-events-none absolute top-0 bottom-0 w-[2px] -translate-x-1/2"
            style={{
              left: `${split}%`,
              backgroundColor: preset.accent,
              boxShadow: `0 0 18px ${preset.accent}`,
            }}
          >
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/85 border-2 flex items-center justify-center text-white shadow-xl"
              style={{
                borderColor: preset.accent,
                boxShadow: `0 0 22px ${preset.accent}88`,
              }}
            >
              <MoveHorizontal className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Grade Spec Side Panel */}
        <div className="glass-hud rounded-3xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <span
              className="font-mono text-[10px] tracking-[0.22em] uppercase block"
              style={{ color: preset.accent }}
            >
              {preset.lutTag}
            </span>
            <h3 className="font-display font-bold text-2xl text-white">
              {preset.name}
            </h3>
            <p className="text-sm text-zinc-300/90 leading-relaxed">
              {preset.description}
            </p>
          </div>

          {/* Simulated live RGB intensity bars */}
          <div className="space-y-3 pt-4 border-t border-white/10">
            {[
              { label: 'SHADOW SPLIT', val: preset.id === 'kodak-2383' ? 68 : 84, color: '#00E5FF' },
              { label: 'MIDTONE CONTRAST', val: preset.id === 'noir' ? 96 : 78, color: '#C084FC' },
              { label: 'HALATION GLOW', val: preset.id === 'cyber-coral' ? 88 : 64, color: '#FF6B6B' },
            ].map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex justify-between font-mono text-[9px] tracking-[0.18em] text-zinc-400">
                  <span>{bar.label}</span>
                  <span>{bar.val}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${bar.val}%`, backgroundColor: bar.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Keyboard-accessible range control */}
          <label className="block space-y-1.5">
            <span className="font-mono text-[9px] tracking-[0.2em] text-zinc-500 uppercase flex justify-between">
              <span>Split Position</span>
              <span>{Math.round(split)}%</span>
            </span>
            <input
              type="range"
              min={4}
              max={96}
              value={Math.round(split)}
              onChange={(e) => setSplit(Number(e.target.value))}
              className="w-full accent-cyan-400"
              aria-label="Color grading comparison split position"
            />
          </label>
        </div>
      </div>
    </section>
  );
}
