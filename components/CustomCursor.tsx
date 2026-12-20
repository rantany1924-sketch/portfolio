'use client';

import { useEffect, useRef, useState } from 'react';

interface ClickBurst {
  id: number;
  x: number;
  y: number;
}

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, label, [data-cursor="hover"]';

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [bursts, setBursts] = useState<ClickBurst[]>([]);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const burstIdRef = useRef(0);

  useEffect(() => {
    // Only activate custom cursor on fine-pointer desktop devices
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!mq.matches) return;
    setEnabled(true);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let isHovering = false;
    let isPressed = false;
    let isVisible = false;
    let rafId = 0;

    const handleMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      isVisible = true;

      const target = e.target as HTMLElement | null;
      isHovering = Boolean(target?.closest(INTERACTIVE_SELECTOR));

      if (dotRef.current) {
        dotRef.current.style.opacity = '1';
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${isPressed ? 0.6 : isHovering ? 1.45 : 1})`;
        dotRef.current.style.backgroundColor = isHovering ? '#C084FC' : '#00E5FF';
        dotRef.current.style.boxShadow = isHovering
          ? '0 0 14px rgba(192,132,252,0.95)'
          : '0 0 12px rgba(0,229,255,0.95)';
      }
    };

    const handleDown = (e: MouseEvent) => {
      isPressed = true;
      const id = ++burstIdRef.current;
      const x = e.clientX;
      const y = e.clientY;
      setBursts((prev) => [...prev.slice(-4), { id, x, y }]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 620);
    };

    const handleUp = () => {
      isPressed = false;
    };

    const handleLeave = () => {
      isVisible = false;
      if (dotRef.current) dotRef.current.style.opacity = '0';
      if (ringRef.current) ringRef.current.style.opacity = '0';
    };

    const tick = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      if (ringRef.current && isVisible) {
        const scale = isPressed ? 0.72 : isHovering ? 1.65 : 1;
        ringRef.current.style.opacity = '1';
        ringRef.current.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) translate(-50%, -50%) scale(${scale})`;
        ringRef.current.style.borderColor = isHovering
          ? 'rgba(192, 132, 252, 0.9)'
          : 'rgba(0, 229, 255, 0.75)';
        ringRef.current.style.backgroundColor = isHovering
          ? 'rgba(192, 132, 252, 0.1)'
          : 'rgba(0, 229, 255, 0.03)';
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown, { passive: true });
    window.addEventListener('mouseup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[120] overflow-hidden" aria-hidden="true">
      {/* Expanding neon click shockwave + splice ticks */}
      {bursts.map((burst) => (
        <div
          key={burst.id}
          className="absolute"
          style={{ left: burst.x, top: burst.y }}
        >
          <span className="cursor-ripple" />
          <span className="cursor-ripple cursor-ripple-delayed" />
          {[0, 90, 180, 270].map((deg) => (
            <span
              key={deg}
              className="cursor-spark"
              style={{ '--spark-rot': `${deg}deg` } as React.CSSProperties}
            />
          ))}
        </div>
      ))}

      {/* Smooth trailing viewfinder reticle ring */}
      <div
        ref={ringRef}
        className="absolute left-0 top-0 w-9 h-9 rounded-full border transition-[border-color,background-color] duration-200 opacity-0 will-change-transform"
        style={{
          boxShadow: '0 0 18px rgba(0, 229, 255, 0.25)',
        }}
      >
        {/* Subtle 4-corner cinema viewfinder crosshair ticks */}
        <span className="absolute -top-[2px] left-1/2 -translate-x-1/2 w-[2px] h-[5px] bg-white/80 rounded-full" />
        <span className="absolute -bottom-[2px] left-1/2 -translate-x-1/2 w-[2px] h-[5px] bg-white/80 rounded-full" />
        <span className="absolute -left-[2px] top-1/2 -translate-y-1/2 h-[2px] w-[5px] bg-white/80 rounded-full" />
        <span className="absolute -right-[2px] top-1/2 -translate-y-1/2 h-[2px] w-[5px] bg-white/80 rounded-full" />
      </div>

      {/* Instant center precision dot */}
      <div
        ref={dotRef}
        className="absolute left-0 top-0 w-2 h-2 rounded-full bg-cyan-300 opacity-0 will-change-transform"
      />
    </div>
  );
}
