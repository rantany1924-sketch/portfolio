'use client';

import { motion } from 'framer-motion';
import { Quote, Star } from 'lucide-react';

const CLIENT_LOGOS = [
  'VELOCITY LABS',
  'KAIRO RECORDS',
  'NORTHFRAME PICTURES',
  'HARBORLINE FILMS',
  'HELIOS APPAREL',
  'OBSIDIAN AUDIO',
  'SUBWAVE COLLECTIVE',
  'FRAMECRAFT ORIGINALS',
];

const TESTIMONIALS = [
  {
    quote:
      'Dilux turned 9 hours of chaotic launch footage into a 72-second spot that doubled our landing-page hold rate in week one.',
    author: 'Marcus Vance',
    role: 'Creative Director · Velocity Labs',
    metric: '1.4M VIEWS',
    color: '#00E5FF',
  },
  {
    quote:
      'His ACEScct night grade saved our music video. Skin tones stayed rich while the neons popped like real 35mm film stock.',
    author: 'Elena Rostova',
    role: 'Director · Kairo Records',
    metric: '48H TURNAROUND',
    color: '#C084FC',
  },
  {
    quote:
      'Cleanest turnovers our finishing house received all year — AAFs, stems, LUTs, and broadcast loudness QC passed on try one.',
    author: 'Devon Brooks',
    role: 'Post Producer · Harborline Films',
    metric: 'QC PASSED',
    color: '#9999FF',
  },
];

export default function TrustSection() {
  const repeated = [...CLIENT_LOGOS, ...CLIENT_LOGOS];

  return (
    <section className="space-y-14">
      {/* Infinite Client Marquee */}
      <div className="space-y-5">
        <p className="font-mono text-[10px] tracking-[0.26em] text-zinc-500 uppercase text-center">
          Trusted by Creators, Studios &amp; Brands Worldwide
        </p>

        <div className="relative overflow-hidden py-4 border-y border-white/10 marquee-mask">
          <div className="marquee-track flex items-center gap-12 sm:gap-16 whitespace-nowrap w-max">
            {repeated.map((brand, i) => (
              <span
                key={`${brand}-${i}`}
                className="font-display font-bold text-sm sm:text-base tracking-[0.18em] text-zinc-400/80 hover:text-white transition-colors"
              >
                {brand}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 3-Column Client Testimonials */}
      <div className="grid md:grid-cols-3 gap-5">
        {TESTIMONIALS.map((item, idx) => (
          <motion.article
            key={item.author}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
            className="glass-hud rounded-3xl p-6 flex flex-col justify-between gap-6 border border-white/10 relative overflow-hidden"
          >
            <div
              className="pointer-events-none absolute -top-16 -right-16 w-40 h-40 rounded-full blur-3xl opacity-18"
              style={{ backgroundColor: item.color }}
            />

            <div className="relative space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-amber-300" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, si) => (
                    <Star key={si} className="w-3 h-3 fill-current" />
                  ))}
                </div>
                <span
                  className="font-mono text-[9px] tracking-[0.18em] uppercase px-2.5 py-1 rounded-full border"
                  style={{
                    borderColor: `${item.color}55`,
                    color: item.color,
                    backgroundColor: `${item.color}14`,
                  }}
                >
                  {item.metric}
                </span>
              </div>

              <Quote className="w-5 h-5 text-white/20" />

              <p className="text-sm text-zinc-200/95 leading-relaxed">
                “{item.quote}”
              </p>
            </div>

            <div className="relative pt-4 border-t border-white/10">
              <div className="font-display font-bold text-sm text-white">
                {item.author}
              </div>
              <div className="font-mono text-[10px] tracking-[0.1em] text-zinc-400 mt-0.5">
                {item.role}
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
