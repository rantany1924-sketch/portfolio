'use client';

import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Sparkles } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/contactConfig';

const PACKAGES = [
  {
    code: 'TIER 01',
    name: 'Short-Form / Reel Cut',
    price: 'Custom Quote',
    subtitle: 'For high-retention YouTube Shorts, Reels & launch teasers (up to 90s).',
    accent: '#9999FF',
    featured: false,
    features: [
      'Beat-synced edit & 0–3s hook design',
      'Clean color grade + subtle SFX',
      'Dynamic captions & pacing cuts',
      '48h first draft + 2 revision rounds',
    ],
    waMessage: 'Hi Dilux! I’m interested in the *Short-Form / Reel Cut* package.',
  },
  {
    code: 'TIER 02',
    name: 'Signature Film / Spot',
    price: 'Most Popular',
    subtitle: 'Full commercial, music video, or trailer finishing from RAW to master.',
    accent: '#00E5FF',
    featured: true,
    features: [
      'Full narrative assembly & match cuts',
      'ACEScct color grading + film grain/halation',
      'After Effects titles & cleanups',
      '-14 LUFS sound design + 16:9 & 9:16 exports',
    ],
    waMessage: 'Hi Dilux! I’m interested in the *Signature Film / Spot* full-post package.',
  },
  {
    code: 'TIER 03',
    name: 'Monthly Post Partner',
    price: 'Retainer',
    subtitle: 'Dedicated editing, color & motion pipeline for agencies and creators.',
    accent: '#C084FC',
    featured: false,
    features: [
      'Priority 48h turnaround queue',
      'Unlimited minor cutdowns & reframes',
      'Shared proxy/project template setup',
      'Direct WhatsApp creative channel',
    ],
    waMessage: 'Hi Dilux! I’d like to discuss a *Monthly Post Partner* retainer.',
  },
];

export default function PricingSection() {
  return (
    <section id="packages" className="space-y-10">
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55 }}
        className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
      >
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/15 bg-white/[0.04]">
            <Sparkles className="w-3 h-3 text-cyan-300" />
            <span className="font-mono text-[10px] tracking-[0.22em] text-zinc-200 uppercase">
              Ways To Work Together
            </span>
          </div>
          <h2 className="font-display font-extrabold text-[clamp(2.1rem,4.8vw,3.7rem)] leading-[0.95] tracking-[-0.03em] text-white">
            Simple engagement.
            <br />
            <span className="text-zinc-500">Zero agency overhead.</span>
          </h2>
        </div>

        <p className="text-sm sm:text-base text-zinc-400 max-w-md leading-relaxed">
          Every quote is scoped honestly around footage volume, runtime, and deadline — direct
          with Dilux Antany from first frame to final master.
        </p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-5 items-stretch">
        {PACKAGES.map((pkg, idx) => (
          <motion.article
            key={pkg.name}
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
            className="relative rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-8 border backdrop-blur-xl transition-transform duration-300 hover:-translate-y-1 overflow-hidden"
            style={{
              backgroundColor: pkg.featured
                ? 'rgba(12, 18, 28, 0.92)'
                : 'rgba(10, 11, 18, 0.72)',
              borderColor: pkg.featured
                ? `${pkg.accent}85`
                : 'rgba(255,255,255,0.1)',
              boxShadow: pkg.featured
                ? `0 28px 80px -28px ${pkg.accent}55, inset 0 1px 0 rgba(255,255,255,0.16)`
                : 'inset 0 1px 0 rgba(255,255,255,0.06)',
            }}
          >
            <div
              className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px]"
              style={{
                background: `linear-gradient(90deg, transparent, ${pkg.accent}, transparent)`,
              }}
            />

            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-mono text-[10px] tracking-[0.22em] uppercase"
                  style={{ color: pkg.accent }}
                >
                  {pkg.code}
                </span>
                <span
                  className="px-2.5 py-0.5 rounded-full font-mono text-[9px] tracking-[0.16em] uppercase border"
                  style={{
                    borderColor: `${pkg.accent}60`,
                    color: pkg.featured ? '#000' : pkg.accent,
                    backgroundColor: pkg.featured ? pkg.accent : `${pkg.accent}15`,
                  }}
                >
                  {pkg.price}
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="font-display font-bold text-2xl text-white">
                  {pkg.name}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {pkg.subtitle}
                </p>
              </div>

              <ul className="space-y-2.5 pt-3 border-t border-white/10">
                {pkg.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-2.5 text-sm text-zinc-200/90"
                  >
                    <Check
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: pkg.accent }}
                    />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <a
              href={buildWhatsAppUrl(pkg.waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-full font-semibold text-xs tracking-[0.14em] uppercase transition-all hover:brightness-110"
              style={{
                backgroundColor: pkg.featured ? pkg.accent : 'rgba(255,255,255,0.08)',
                color: pkg.featured ? '#05060A' : '#FFFFFF',
                border: pkg.featured ? 'none' : '1px solid rgba(255,255,255,0.16)',
              }}
            >
              Request Scope
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
