'use client';

import { Play } from 'lucide-react';
import type { ProjectItem } from '@/lib/projectsData';

export default function ProjectArtwork({ project }: { project: ProjectItem }) {
  const { accentHex, secondaryHex, visualPattern } = project;
  return (
    <div className="relative w-full aspect-[16/10] overflow-hidden rounded-2xl border border-white/10 bg-[#070810]">
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 26% 28%, ${accentHex}44, transparent 58%), radial-gradient(circle at 82% 76%, ${secondaryHex}38, transparent 56%), linear-gradient(145deg, #0E101C, #06060B)`,
        }}
      />

      {visualPattern === 'bars' && (
        <div className="absolute inset-0 flex items-center justify-center gap-2 px-10 opacity-75">
          {[32, 64, 92, 48, 84, 38, 74, 56, 98, 42, 68, 30].map((h, i) => (
            <span
              key={i}
              className="flex-1 rounded-full"
              style={{
                height: `${h * 0.58}%`,
                background: `linear-gradient(180deg, ${accentHex}, ${secondaryHex})`,
                opacity: 0.4 + (h / 100) * 0.6,
              }}
            />
          ))}
        </div>
      )}

      {visualPattern === 'rings' && (
        <div className="absolute inset-0 flex items-center justify-center opacity-70">
          {[92, 138, 188, 240].map((size, i) => (
            <span
              key={size}
              className="absolute rounded-full border"
              style={{
                width: size,
                height: size,
                borderColor: i % 2 === 0 ? `${accentHex}70` : `${secondaryHex}55`,
                boxShadow: i === 0 ? `0 0 36px ${accentHex}55` : 'none',
              }}
            />
          ))}
          <span
            className="w-8 h-8 rounded-full"
            style={{
              background: `radial-gradient(circle, #ffffff, ${accentHex})`,
              boxShadow: `0 0 38px ${accentHex}`,
            }}
          />
        </div>
      )}

      {visualPattern === 'grid' && (
        <div
          className="absolute inset-0 opacity-45"
          style={{
            backgroundImage: `linear-gradient(${accentHex}40 1px, transparent 1px), linear-gradient(90deg, ${accentHex}40 1px, transparent 1px)`,
            backgroundSize: '36px 36px',
            transform: 'perspective(380px) rotateX(48deg) scale(1.4)',
            transformOrigin: 'center bottom',
          }}
        />
      )}

      {visualPattern === 'streak' && (
        <div className="absolute inset-0 flex flex-col justify-center gap-3 px-6">
          <span
            className="h-[3px] w-full rounded-full"
            style={{
              background: `linear-gradient(90deg, transparent, ${accentHex}, #FFFFFF, ${secondaryHex}, transparent)`,
              boxShadow: `0 0 28px ${accentHex}`,
            }}
          />
          <span
            className="h-[1.5px] w-4/5 mx-auto rounded-full opacity-60"
            style={{
              background: `linear-gradient(90deg, transparent, ${secondaryHex}, transparent)`,
            }}
          />
        </div>
      )}

      {visualPattern === 'scopes' && (
        <div className="absolute inset-0 flex items-center justify-center gap-6 opacity-80">
          {[accentHex, '#00E5FF', secondaryHex].map((c, i) => (
            <div
              key={`${c}-${i}`}
              className="w-16 h-16 rounded-full border-2 flex items-center justify-center"
              style={{
                borderColor: `${c}90`,
                boxShadow: `inset 0 0 20px ${c}44`,
                transform: `translateY(${i === 1 ? -8 : 8}px)`,
              }}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c }} />
            </div>
          ))}
        </div>
      )}

      {visualPattern === 'wave' && (
        <svg viewBox="0 0 400 160" className="absolute inset-0 w-full h-full opacity-80" fill="none">
          <path
            d="M0 95 C55 30, 110 140, 165 75 C220 12, 275 130, 330 68 C365 32, 385 60, 400 50"
            stroke={accentHex}
            strokeWidth="3"
          />
          <path
            d="M0 110 C60 60, 120 145, 185 88 C250 32, 305 125, 400 82"
            stroke={secondaryHex}
            strokeWidth="2"
            strokeOpacity="0.6"
          />
        </svg>
      )}

      <div className="absolute inset-0 flex flex-col justify-between p-3.5 pointer-events-none">
        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-zinc-200/85">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/55 border border-white/10">
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentHex }} />
            {project.aspect}
          </span>
          <span className="px-2 py-0.5 rounded bg-black/55 border border-white/10">
            {project.duration} · {project.year}
          </span>
        </div>

        <div className="flex items-end justify-between">
          <span className="font-mono text-[10px] tracking-[0.16em] text-white/75 uppercase bg-black/45 px-2 py-0.5 rounded">
            {project.client}
          </span>
          <span
            className="w-9 h-9 rounded-full flex items-center justify-center bg-black/60 border border-white/25 text-white backdrop-blur-md transition-transform duration-300 group-hover:scale-110"
            style={{ boxShadow: `0 0 18px ${accentHex}66` }}
          >
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          </span>
        </div>
      </div>

      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 4px)',
        }}
      />
    </div>
  );
}
