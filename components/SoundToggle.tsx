'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

/**
 * Tactile Web Audio API micro-SFX synthesizer (zero external MP3 dependencies).
 * Muted by default so browsers never surprise users; clicking toggles subtle cinema UI ticks.
 */
export default function SoundToggle() {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);

  const playTone = useCallback((freq: number, duration: number, gainPeak: number) => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!ctxRef.current) {
        ctxRef.current = new AudioCtx();
      }
      const ctx = ctxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.65, ctx.currentTime + duration);

      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(gainPeak, ctx.currentTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration + 0.01);
    } catch {
      // Audio blocked/unsupported — ignore silently
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a')) {
        playTone(620, 0.07, 0.05);
      }
    };

    const handleHover = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.matches('button, a')) {
        playTone(1080, 0.035, 0.02);
      }
    };

    document.addEventListener('mousedown', handleClick, true);
    document.addEventListener('mouseenter', handleHover, true);
    return () => {
      document.removeEventListener('mousedown', handleClick, true);
      document.removeEventListener('mouseenter', handleHover, true);
    };
  }, [enabled, playTone]);

  const handleToggle = () => {
    const next = !enabled;
    setEnabled(next);
    if (next) {
      playTone(880, 0.09, 0.05);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={enabled ? 'Mute UI sound effects' : 'Enable UI sound effects'}
      title={enabled ? 'UI SFX On (click to mute)' : 'UI SFX Off (click for subtle sound)'}
      className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-black/55 backdrop-blur-xl border border-white/12 font-mono text-[10px] tracking-[0.12em] uppercase transition-all hover:border-cyan-300/50"
      style={{ color: enabled ? '#00E5FF' : 'rgba(255,255,255,0.55)' }}
    >
      {enabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
      <span>{enabled ? 'SFX' : 'MUTE'}</span>
    </button>
  );
}
