'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Clock, Copy } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';
import {
  RESPONSE_SLA,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
} from '@/lib/contactConfig';

const PROJECT_TYPES = [
  'Commercial',
  'Music Film',
  'Color Grade',
  'Motion Design',
  'Trailer / Doc',
  'Full Post Pipeline',
];

export default function WhatsAppContact() {
  const [name, setName] = useState('');
  const [selectedType, setSelectedType] = useState(PROJECT_TYPES[0]);
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);

  const composedMessage = `Hi Dilux! I'm ${name.trim() || 'reaching out about a project'}. I need help with *${selectedType}*.${notes.trim() ? `\n\nProject details: ${notes.trim()}` : ''}`;
  const whatsappUrl = buildWhatsAppUrl(composedMessage);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(WHATSAPP_DISPLAY);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted contexts; ignore silently
    }
  };

  return (
    <section
      id="whatsapp-contact"
      className="relative pt-16 sm:pt-20 border-t border-white/12 space-y-10"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55 }}
        className="grid lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-14 items-start"
      >
        {/* Left: Bold Headline & Direct WhatsApp Status Card */}
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/10">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399] animate-pulse" />
            <span className="font-mono text-[10px] tracking-[0.22em] text-emerald-200 uppercase">
              Direct WhatsApp Line
            </span>
          </div>

          <h2 className="font-display font-extrabold text-[clamp(2.2rem,5vw,3.9rem)] leading-[0.94] tracking-[-0.03em] text-white">
            Start a cut on
            <br />
            <span className="bg-gradient-to-r from-emerald-300 via-cyan-300 to-white bg-clip-text text-transparent">
              WhatsApp.
            </span>
          </h2>

          <p className="text-sm sm:text-base text-zinc-300/90 leading-relaxed max-w-md">
            Skip slow email threads. Message Dilux Antany directly with your raw footage link,
            deadline, or creative reference for a fast turnaround estimate.
          </p>

          {/* Compact direct number tile */}
          <div className="inline-flex flex-wrap items-center gap-4 px-5 py-4 rounded-2xl border border-emerald-400/25 bg-[#08120F]/80 backdrop-blur-xl">
            <div className="w-11 h-11 rounded-xl bg-emerald-400/15 border border-emerald-400/35 flex items-center justify-center text-[#25D366] shrink-0">
              <WhatsAppIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                WhatsApp Direct
              </div>
              <div className="font-mono text-sm sm:text-base font-semibold text-white tracking-wide mt-0.5">
                {WHATSAPP_DISPLAY}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 bg-white/5 font-mono text-[10px] tracking-widest text-zinc-200 hover:bg-white/10 transition"
              title="Copy WhatsApp number"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-300" />
                  COPIED
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  COPY
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-zinc-400">
            <Clock className="w-3.5 h-3.5 text-emerald-300" />
            <span>{RESPONSE_SLA} · Worldwide Remote</span>
          </div>
        </div>

        {/* Right: Interactive Pre-filled WhatsApp Composer */}
        <div className="relative rounded-3xl p-6 sm:p-8 border border-emerald-400/25 bg-gradient-to-b from-[#0A1312]/90 via-[#080B10]/95 to-[#06070B]/95 backdrop-blur-2xl shadow-[0_32px_90px_-32px_rgba(52,211,153,0.28)] space-y-5 overflow-hidden">
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full blur-[110px] opacity-20 bg-emerald-400"
          />

          <div className="relative space-y-4">
            <div className="space-y-2">
              <span className="font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase block">
                01 · Project Type
              </span>
              <div className="flex flex-wrap gap-2">
                {PROJECT_TYPES.map((type) => {
                  const isActive = type === selectedType;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSelectedType(type)}
                      className="px-3 py-1.5 rounded-full font-mono text-[10px] tracking-[0.12em] uppercase border transition-all"
                      style={{
                        borderColor: isActive ? '#34D399' : 'rgba(255,255,255,0.12)',
                        backgroundColor: isActive
                          ? 'rgba(52,211,153,0.18)'
                          : 'rgba(255,255,255,0.03)',
                        color: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.6)',
                      }}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block space-y-1.5">
              <span className="font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                02 · Your Name
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Marcus Vance"
                className="w-full px-4 py-3 rounded-xl bg-black/55 border border-white/15 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-400 transition"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                03 · Quick Brief / Deadline
              </span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Runtime, raw footage format, deadline, or reference link..."
                className="w-full px-4 py-3 rounded-xl bg-black/55 border border-white/15 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-400 transition resize-none"
              />
            </label>

            {/* Primary WhatsApp Launch Button */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-gradient-to-r from-emerald-300 via-emerald-400 to-cyan-300 text-black font-bold text-xs tracking-[0.14em] uppercase transition-all hover:brightness-110 hover:shadow-[0_0_32px_rgba(52,211,153,0.45)]"
            >
              <WhatsAppIcon className="w-4 h-4" />
              Chat on WhatsApp
              <ArrowUpRight className="w-4 h-4" />
            </a>

            <p className="font-mono text-[10px] text-zinc-500 text-center tracking-wide">
              Opens WhatsApp with your project brief pre-filled
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
