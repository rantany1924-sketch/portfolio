'use client';

import { forwardRef, useImperativeHandle, useRef } from 'react';
import { ArrowDown, ArrowUpRight, Film, Play, Sparkles, User } from 'lucide-react';
import {
  TIMELINE_STOPS,
  formatFullTimecode,
  getActiveStopIndex,
  getStopPanelWeight,
  type TimelineStop,
} from '@/lib/timelineData';

export interface ScrollOverlayHandle {
  update: (offset: number) => void;
}

interface ScrollOverlayProps {
  onJumpToStop: (offset: number) => void;
  onOpenShowreel: () => void;
  onOpenBooking: () => void;
  onScrollToDisciplines: () => void;
}

function AboutAccent({ color }: { color: string }) {
  return (
    <div className="grid grid-cols-3 gap-2.5" aria-hidden="true">
      {[
        { k: 'CUTS', v: '140+' },
        { k: 'YEARS', v: '06+' },
        { k: 'MASTER', v: 'HDR' },
      ].map((stat) => (
        <div
          key={stat.k}
          className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-center"
        >
          <div className="font-display font-bold text-lg leading-none" style={{ color }}>
            {stat.v}
          </div>
          <div className="font-mono text-[9px] tracking-[0.18em] text-zinc-400 mt-1">
            {stat.k}
          </div>
        </div>
      ))}
    </div>
  );
}

function WaveformAccent({ color }: { color: string }) {
  const heights = [38, 62, 46, 88, 66, 98, 54, 76, 92, 44, 72, 52, 86, 40, 68, 50, 94, 58];
  return (
    <div className="flex items-center gap-[3px] h-8" aria-hidden="true">
      {heights.map((h, i) => (
        <span
          key={i}
          className="beat-bar w-[3px] rounded-full"
          style={{
            height: `${h}%`,
            backgroundColor: i % 3 === 0 ? '#E4E4FF' : color,
            animationDelay: `${-(i * 0.085).toFixed(3)}s`,
            animationDuration: `${(0.88 + (i % 4) * 0.14).toFixed(2)}s`,
          }}
        />
      ))}
    </div>
  );
}

function NodeGraphAccent() {
  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      {[
        { label: 'CST', color: '#00E5FF' },
        { label: 'LOOK', color: '#FBBF24' },
        { label: 'HALO', color: '#FF6B6B' },
        { label: 'OUT', color: '#00E5FF' },
      ].map((node, i, arr) => (
        <div key={node.label} className="flex items-center gap-2">
          <div
            className="px-2 py-1 rounded-md border font-mono text-[10px] tracking-wider bg-black/50"
            style={{ borderColor: `${node.color}80`, color: node.color }}
          >
            {node.label}
          </div>
          {i < arr.length - 1 && (
            <span className="h-[1.5px] w-4 bg-gradient-to-r from-cyan-400/70 to-rose-400/70" />
          )}
        </div>
      ))}
    </div>
  );
}

function KeyframeCurveAccent({ color }: { color: string }) {
  return (
    <div className="flex items-center gap-3" aria-hidden="true">
      <svg width="140" height="30" viewBox="0 0 140 30" fill="none">
        <path
          d="M 4 24 C 34 24, 38 6, 70 6 C 102 6, 108 22, 136 4"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line x1="4" y1="24" x2="34" y2="24" stroke="rgba(255,255,255,0.35)" strokeDasharray="3 3" />
        <line x1="108" y1="22" x2="136" y2="4" stroke="rgba(255,255,255,0.35)" strokeDasharray="3 3" />
        <rect x="1" y="21" width="6" height="6" transform="rotate(45 4 24)" fill="#FFFFFF" />
        <rect x="67" y="3" width="6" height="6" transform="rotate(45 70 6)" fill={color} />
        <rect x="133" y="1" width="6" height="6" transform="rotate(45 136 4)" fill="#FFFFFF" />
      </svg>
      <span className="font-mono text-[10px] text-blue-300/80 tracking-widest">
        EASY EASE · 85%
      </span>
    </div>
  );
}

function BroadcastAccent({ color }: { color: string }) {
  return (
    <div className="flex items-center gap-2.5 font-mono text-[10px] tracking-widest" aria-hidden="true">
      <span
        className="inline-block w-2 h-2 rounded-full animate-pulse"
        style={{ backgroundColor: color, boxShadow: `0 0 10px ${color}` }}
      />
      <span className="text-purple-200/90">QC PASSED</span>
      <span className="text-white/25">|</span>
      <span className="text-white/60">-14.0 LUFS</span>
      <span className="text-white/25">|</span>
      <span className="text-white/60">IMF 4K</span>
    </div>
  );
}

function StopVisual({ stop }: { stop: TimelineStop }) {
  if (stop.visualMode === 'about') return <AboutAccent color={stop.accentHex} />;
  if (stop.visualMode === 'waveform') return <WaveformAccent color={stop.accentHex} />;
  if (stop.visualMode === 'nodes') return <NodeGraphAccent />;
  if (stop.visualMode === 'keyframes') return <KeyframeCurveAccent color={stop.accentHex} />;
  if (stop.visualMode === 'broadcast') return <BroadcastAccent color={stop.accentHex} />;
  return null;
}

const ScrollOverlay = forwardRef<ScrollOverlayHandle, ScrollOverlayProps>(
  function ScrollOverlay(
    { onJumpToStop, onOpenShowreel, onOpenBooking, onScrollToDisciplines },
    ref
  ) {
    const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
    const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
    const timecodeRef = useRef<HTMLSpanElement>(null);
    const frameRef = useRef<HTMLSpanElement>(null);
    const railFillRef = useRef<HTMLDivElement>(null);
    const playheadRef = useRef<HTMLDivElement>(null);
    const bottomBarRef = useRef<HTMLDivElement>(null);
    const scrollHintRef = useRef<HTMLDivElement>(null);
    const dotRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const lastActiveRef = useRef<number>(-1);

    useImperativeHandle(ref, () => ({
      update(offset: number) {
        const clamped = Math.max(0, Math.min(1, offset));
        const activeIdx = getActiveStopIndex(clamped);
        const activeStop = TIMELINE_STOPS[activeIdx];

        for (let i = 0; i < TIMELINE_STOPS.length; i++) {
          const el = panelRefs.current[i];
          const stop = TIMELINE_STOPS[i];
          if (!el) continue;

          const weight = getStopPanelWeight(clamped, i);
          const slideDir = stop.textSide === 'right' ? 1 : -1;
          const translateX = (1 - weight) * 46 * slideDir;
          const translateY = (1 - weight) * 18;

          el.style.opacity = weight.toFixed(3);
          el.style.transform = `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0)`;
          el.style.visibility = weight < 0.01 ? 'hidden' : 'visible';

          const cardEl = cardRefs.current[i];
          if (cardEl) {
            cardEl.style.pointerEvents = weight > 0.35 ? 'auto' : 'none';
          }
        }

        if (timecodeRef.current) {
          timecodeRef.current.textContent = formatFullTimecode(clamped);
          timecodeRef.current.style.color = activeStop.accentHex;
        }
        if (frameRef.current) {
          const frame = Math.min(7200, Math.round(clamped * 7200));
          frameRef.current.textContent = `F${String(frame).padStart(4, '0')}`;
        }
        if (railFillRef.current) {
          railFillRef.current.style.height = `${(clamped * 100).toFixed(2)}%`;
          railFillRef.current.style.background = `linear-gradient(180deg, #00E5FF, ${activeStop.accentHex})`;
        }
        if (playheadRef.current) {
          playheadRef.current.style.top = `${(clamped * 100).toFixed(2)}%`;
          playheadRef.current.style.backgroundColor = activeStop.accentHex;
          playheadRef.current.style.boxShadow = `0 0 14px ${activeStop.accentHex}`;
        }
        if (bottomBarRef.current) {
          bottomBarRef.current.style.width = `${(clamped * 100).toFixed(2)}%`;
          bottomBarRef.current.style.background = `linear-gradient(90deg, #00E5FF, ${activeStop.accentHex}, #C084FC)`;
        }
        if (scrollHintRef.current) {
          const hintOpacity = Math.max(0, 1 - clamped * 7);
          scrollHintRef.current.style.opacity = hintOpacity.toFixed(3);
        }

        if (lastActiveRef.current !== activeIdx) {
          lastActiveRef.current = activeIdx;
          dotRefs.current.forEach((btn, idx) => {
            if (!btn) return;
            const isActive = idx === activeIdx;
            const stop = TIMELINE_STOPS[idx];
            btn.setAttribute('aria-current', isActive ? 'step' : 'false');
            const dot = btn.querySelector('[data-dot]') as HTMLElement | null;
            if (dot) {
              dot.style.backgroundColor = isActive ? stop.accentHex : 'rgba(255,255,255,0.28)';
              dot.style.transform = isActive ? 'scale(1.45)' : 'scale(1)';
              dot.style.boxShadow = isActive ? `0 0 12px ${stop.accentHex}` : 'none';
            }
          });
          labelRefs.current.forEach((lbl, idx) => {
            if (!lbl) return;
            const isActive = idx === activeIdx;
            lbl.style.color = isActive ? '#FFFFFF' : 'rgba(255,255,255,0.42)';
            lbl.style.opacity = isActive ? '1' : '0.7';
          });
        }
      },
    }));

    return (
      <div className="pointer-events-none absolute inset-0 z-20 select-none">
        {/* Synced alternating LEFT <-> RIGHT editorial HUD panels inside the sticky 3D stage */}
        {TIMELINE_STOPS.map((stop, idx) => {
          const isHero = idx === 0;
          const isAbout = idx === 1;
          const isFinal = idx === TIMELINE_STOPS.length - 1;
          const alignClass =
            stop.textSide === 'right'
              ? 'md:justify-end md:pr-24 lg:pr-32'
              : 'md:justify-start md:pl-14 lg:pl-20';

          return (
            <div
              key={stop.id}
              ref={(el) => {
                panelRefs.current[idx] = el;
              }}
              style={{
                opacity: isHero ? 1 : 0,
                visibility: isHero ? 'visible' : 'hidden',
                transform: 'translate3d(0, 0, 0)',
              }}
              className={`pointer-events-none absolute inset-0 flex items-end md:items-center justify-center px-4 sm:px-8 pb-20 sm:pb-16 md:pb-0 will-change-transform ${alignClass}`}
            >
              <div
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="w-full max-w-[520px]"
                style={{ pointerEvents: isHero ? 'auto' : 'none' }}
              >
                {isHero ? (
                  <div className="space-y-3.5 sm:space-y-6 rounded-3xl sm:rounded-none p-4 sm:p-0 bg-black/55 sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none border border-white/10 sm:border-none">
                    <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full border border-cyan-400/30 bg-black/50 backdrop-blur-md">
                      <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#00E5FF]" />
                      <span className="font-mono text-[9px] sm:text-[11px] tracking-[0.16em] sm:tracking-[0.2em] text-zinc-100 uppercase">
                        {stop.eyebrow}
                      </span>
                    </div>

                    <h1 className="font-display font-extrabold text-[clamp(1.85rem,7.2vw,4.5rem)] leading-[0.95] tracking-[-0.03em] text-white drop-shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
                      {stop.title}
                    </h1>

                    <p className="text-xs sm:text-base text-zinc-300/90 leading-relaxed max-w-md text-balance">
                      {stop.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => onJumpToStop(TIMELINE_STOPS[1].offset)}
                        className="group inline-flex items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 rounded-full bg-white text-black font-semibold text-[10px] sm:text-xs tracking-[0.1em] sm:tracking-[0.12em] uppercase transition-all hover:bg-cyan-200 hover:shadow-[0_0_28px_rgba(0,229,255,0.55)]"
                      >
                        Explore
                        <span className="hidden sm:inline">Story &amp; Tools</span>
                        <ArrowDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-y-0.5" />
                      </button>

                      <button
                        type="button"
                        onClick={onOpenShowreel}
                        className="inline-flex items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 rounded-full border border-white/20 bg-white/5 backdrop-blur-md text-white font-semibold text-[10px] sm:text-xs tracking-[0.1em] sm:tracking-[0.12em] uppercase transition-all hover:border-white/40 hover:bg-white/10"
                      >
                        <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
                        Showreel
                      </button>
                    </div>

                    <div className="hidden sm:flex items-center gap-6 pt-4 border-t border-white/10 max-w-sm">
                      {stop.specs.map((spec) => (
                        <div key={spec.label}>
                          <div className="font-mono text-[9px] tracking-[0.18em] text-zinc-500">
                            {spec.label}
                          </div>
                          <div className="font-mono text-[11px] text-zinc-200 mt-0.5">
                            {spec.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="glass-hud rounded-2xl sm:rounded-3xl p-4 sm:p-8 relative overflow-hidden">
                    <div
                      className="pointer-events-none absolute -top-20 -left-20 w-56 h-56 rounded-full blur-3xl opacity-25"
                      style={{ backgroundColor: stop.accentHex }}
                    />

                    <div className="relative space-y-3 sm:space-y-5">
                      <div className="flex items-center justify-between gap-2 sm:gap-4">
                        <span
                          className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-full font-mono text-[9px] sm:text-[10px] tracking-[0.16em] sm:tracking-[0.18em] uppercase border"
                          style={{
                            borderColor: `${stop.accentHex}55`,
                            backgroundColor: `${stop.accentHex}18`,
                            color: stop.accentHex,
                          }}
                        >
                          {isAbout ? (
                            <User className="w-3 h-3" />
                          ) : (
                            <Sparkles className="w-3 h-3" />
                          )}
                          {stop.name}
                        </span>
                        <span className="font-mono text-[10px] sm:text-[11px] text-zinc-400 tracking-widest">
                          TC {stop.timecode}
                        </span>
                      </div>

                      <div className="space-y-1 sm:space-y-2">
                        <p className="font-mono text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.22em] text-zinc-400 uppercase">
                          {stop.eyebrow}
                        </p>
                        <h2 className="font-display font-bold text-xl sm:text-4xl leading-[1.06] tracking-[-0.02em] text-white">
                          {stop.title}
                        </h2>
                      </div>

                      <p className="text-xs sm:text-[15px] text-zinc-300/90 leading-relaxed line-clamp-3 sm:line-clamp-none">
                        {stop.description}
                      </p>

                      <div className="hidden sm:block pt-1 pb-2 border-b border-white/10">
                        <StopVisual stop={stop} />
                      </div>

                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {stop.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md text-[10px] sm:text-[11px] font-mono bg-white/[0.05] border border-white/10 text-zinc-200"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {isFinal ? (
                        <div className="flex flex-wrap items-center gap-3 pt-2">
                          <button
                            type="button"
                            onClick={onOpenBooking}
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-full font-semibold text-xs tracking-[0.14em] uppercase text-black transition-all hover:brightness-110"
                            style={{
                              background: `linear-gradient(135deg, #F5D0FE, ${stop.accentHex})`,
                              boxShadow: `0 0 28px ${stop.accentHex}55`,
                            }}
                          >
                            Book a Cut
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={onOpenShowreel}
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/20 bg-white/5 text-white font-semibold text-xs tracking-[0.14em] uppercase transition-all hover:border-purple-300/60 hover:bg-white/10"
                          >
                            <Film className="w-3.5 h-3.5" />
                            Watch Showreel
                          </button>
                          <button
                            type="button"
                            onClick={onScrollToDisciplines}
                            className="inline-flex items-center gap-2 px-4 py-3 rounded-full border border-cyan-400/35 bg-cyan-400/10 text-cyan-200 font-semibold text-xs tracking-[0.12em] uppercase transition-all hover:bg-cyan-400/20"
                          >
                            Keep Scrolling
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : isAbout ? (
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => onJumpToStop(TIMELINE_STOPS[2].offset)}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-black font-semibold text-xs tracking-[0.14em] uppercase transition-all hover:brightness-110"
                            style={{
                              background: 'linear-gradient(135deg, #67E8F9, #00E5FF)',
                              boxShadow: '0 0 24px rgba(0,229,255,0.4)',
                            }}
                          >
                            See My Software Stack
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-3 gap-3 pt-1">
                          {stop.specs.map((spec) => (
                            <div key={spec.label}>
                              <div className="font-mono text-[9px] tracking-[0.16em] text-zinc-500">
                                {spec.label}
                              </div>
                              <div className="font-mono text-[11px] text-zinc-200 mt-0.5 truncate">
                                {spec.value}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Vertical Timecode Scrub Indicator pinned inside the sticky 3D stage (hidden on very narrow phones to prevent card overlap) */}
        <aside
          aria-label="Timeline scrub navigation"
          className="hidden sm:flex pointer-events-auto absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3"
        >
          <div className="text-right pr-1 hidden sm:block">
            <span
              ref={timecodeRef}
              className="font-mono text-[12px] font-semibold tracking-[0.12em] tabular-nums text-cyan-300 block transition-colors"
            >
              00:00:00
            </span>
            <span
              ref={frameRef}
              className="font-mono text-[9px] tracking-[0.18em] text-zinc-500 tabular-nums"
            >
              F0000
            </span>
          </div>

          <div className="relative flex items-center">
            <div className="flex flex-col justify-between h-[264px] pr-3.5">
              {TIMELINE_STOPS.map((stop, idx) => (
                <button
                  key={stop.id}
                  ref={(el) => {
                    dotRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => onJumpToStop(stop.offset)}
                  className="group flex items-center justify-end gap-2.5 py-1 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60 rounded"
                  title={`Jump to ${stop.name} (${stop.timecode})`}
                >
                  <span
                    ref={(el) => {
                      labelRefs.current[idx] = el;
                    }}
                    className="hidden sm:inline-block font-mono text-[10px] tracking-[0.14em] uppercase transition-all group-hover:text-white"
                    style={{ color: idx === 0 ? '#FFFFFF' : 'rgba(255,255,255,0.42)' }}
                  >
                    {stop.shortCode}
                  </span>
                  <span
                    data-dot
                    className="block w-2 h-2 rounded-full transition-all duration-300"
                    style={{
                      backgroundColor: idx === 0 ? stop.accentHex : 'rgba(255,255,255,0.28)',
                      transform: idx === 0 ? 'scale(1.45)' : 'scale(1)',
                      boxShadow: idx === 0 ? `0 0 12px ${stop.accentHex}` : 'none',
                    }}
                  />
                </button>
              ))}
            </div>

            <div className="relative w-[2px] h-[264px] rounded-full bg-white/15 overflow-visible">
              <div
                ref={railFillRef}
                className="absolute top-0 left-0 w-full rounded-full"
                style={{ height: '0%' }}
              />
              <div
                ref={playheadRef}
                className="absolute -left-[4px] -translate-y-1/2 w-[10px] h-[3px] rounded-full bg-cyan-300 shadow-[0_0_12px_#00E5FF]"
                style={{ top: '0%' }}
              />
            </div>
          </div>

          <span className="font-mono text-[9px] tracking-[0.18em] text-zinc-500 hidden sm:block pr-1">
            00:05:00
          </span>
        </aside>

        {/* Bottom slim horizontal timeline progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/5 pointer-events-none">
          <div ref={bottomBarRef} className="h-full" style={{ width: '0%' }} />
        </div>

        {/* Scroll hint fading smoothly on first scroll */}
        <div
          ref={scrollHintRef}
          className="hidden md:flex items-center gap-2 absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none transition-opacity"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          <span className="font-mono text-[10px] tracking-[0.26em] text-zinc-300 uppercase">
            Scroll to fly through timeline
          </span>
        </div>
      </div>
    );
  }
);

export default ScrollOverlay;
