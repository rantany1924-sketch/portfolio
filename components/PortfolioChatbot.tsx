'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Bot,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';
import { ALL_PROJECTS } from '@/lib/projectsData';
import {
  CONTACT_EMAIL,
  RESPONSE_SLA,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
} from '@/lib/contactConfig';

interface ChatMessage {
  id: number;
  sender: 'bot' | 'user';
  text: string;
  action?: {
    label: string;
    href: string;
    external?: boolean;
  };
}

const QUICK_PROMPTS = [
  'Tell me a joke',
  'Export settings',
  'J-cut vs L-cut',
  'Fun fact',
  'Software stack',
  'All projects',
  'Turnaround & pricing',
  'WhatsApp contact',
];

const JOKES = [
  'Why did the video editor break up with the photographer?\nToo many jump cuts and zero emotional pacing. 🎬',
  'An editor walks into a bar…\n…cuts immediately to the bartender asking “Want that in 4K or H.264?” 🍻',
  'What’s a colorist’s favorite pick-up line?\n“You look way better after my curve adjustment.” 🎨',
  'Premiere Pro crashed at 99% export.\nJust kidding — it was only at 98.7%. 😭',
  'Why don’t editors ever go hiking?\nToo many branches and no Ctrl+Z if you fall off a cliff. ⌨️',
  'Client: “Can you make the logo pop a little more?”\nEditor: *increases scale by 3% and adds a whoosh SFX.* Client: “GENIUS!” ✨',
  'What does a sound designer say on a first date?\n“Your voice sits really nicely around -14 LUFS.” 🎧',
  'Why did the frame rate go to therapy?\nIt couldn’t keep up with 60fps expectations. ⏱️',
];

const FUN_FACTS = [
  'Movies use 24fps not because it’s the best visually — it was simply the cheapest speed that gave acceptable optical audio back in the 1920s! 🎥',
  'The famous “Wilhelm Scream” sound effect has appeared in over 400 films since 1951, including Star Wars and Indiana Jones. 🔊',
  'In a 2-minute movie trailer, editors often make 80 to 130 cuts — roughly one new shot every single second! ✂️',
  'Your eyes spot bad audio far more forgivingly than bad video: viewers click off fuzzy audio 3× faster than soft footage. 🎧',
  'The “180-degree shutter rule” (shutter speed = 2× frame rate, e.g. 1/48s at 24fps) is what creates natural cinematic motion blur. 🎞️',
];

function trySimpleMath(input: string): string | null {
  const cleaned = input.replace(/what\s+is|calculate|equals|\?|=/gi, '').trim();
  if (!/^[0-9+\-*/().\s]{3,32}$/.test(cleaned)) return null;
  if (!/[+\-*/]/.test(cleaned)) return null;
  try {
    // Strict numeric arithmetic only (regex above guarantees digits + operators only)
    const result = Function(`"use strict"; return (${cleaned});`)();
    if (typeof result === 'number' && Number.isFinite(result)) {
      return `Quick math: ${cleaned} = **${Number(result.toFixed(6))}** 🧮`;
    }
  } catch {
    return null;
  }
  return null;
}

function getBotReply(
  rawInput: string,
  state: { jokeIdx: number; factIdx: number }
): Omit<ChatMessage, 'id' | 'sender'> {
  const q = rawInput.toLowerCase().trim();

  // --- 1. Quick Math ---
  const mathAnswer = trySimpleMath(q);
  if (mathAnswer) {
    return { text: mathAnswer.replace(/\*\*/g, '') };
  }

  // --- 2. Jokes & Humor ---
  if (
    q.includes('joke') ||
    q.includes('funny') ||
    q.includes('laugh') ||
    q.includes('meme') ||
    q.includes('make me smile')
  ) {
    const joke = JOKES[state.jokeIdx % JOKES.length];
    state.jokeIdx += 1;
    return { text: `${joke}\n\nWant another one? Just say "joke"!` };
  }

  // --- 3. Fun Facts / Trivia ---
  if (q.includes('fact') || q.includes('trivia') || q.includes('did you know')) {
    const fact = FUN_FACTS[state.factIdx % FUN_FACTS.length];
    state.factIdx += 1;
    return { text: `Fun fact: ${fact}` };
  }

  // --- 4. Casual Conversation ---
  if (q.includes('how are you') || q.includes("how's it going") || q.includes('sup')) {
    return {
      text: 'Rendering smoothly at 60fps and ready to help! 😄 Ask me about video editing tricks, color grading, export settings, a joke, or Dilux Antany’s portfolio.',
    };
  }
  if (q.includes('thank') || q.includes('awesome') || q.includes('cool') || q.includes('nice')) {
    return {
      text: 'Anytime! 🎬 Let me know if you need editing tips, a project quote, or want to reach Dilux directly on WhatsApp.',
    };
  }
  if (q.includes('bye') || q.includes('goodbye') || q.includes('see you')) {
    return {
      text: 'Catch you in the next frame! Reach out anytime if you have footage to cut. ✌️',
    };
  }
  if (q.includes('time') && (q.includes('what') || q.includes('now'))) {
    return {
      text: `Current local time on your device: ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · ${new Date().toLocaleDateString()}. ⏰`,
    };
  }
  if (q.includes('date') || q.includes('today')) {
    return {
      text: `Today is ${new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}. 📅`,
    };
  }
  if (q.includes('who made you') || q.includes('who built you') || q.includes('your name')) {
    return {
      text: 'I’m Dilux AI — the interactive suite assistant built for Dilux Antany’s 3D video editor portfolio. I know his full workflow, projects, general trivia, jokes, and pro editing tips!',
    };
  }

  // --- 5. WhatsApp & Direct Contact ---
  if (
    q.includes('whatsapp') ||
    q.includes('contact') ||
    q.includes('phone') ||
    q.includes('call') ||
    q.includes('hire') ||
    q.includes('book') ||
    q.includes('email')
  ) {
    return {
      text: `You can reach Dilux Antany directly on WhatsApp (${WHATSAPP_DISPLAY}) or email (${CONTACT_EMAIL}). ${RESPONSE_SLA}. Click below to start a pre-filled WhatsApp chat!`,
      action: {
        label: 'Chat on WhatsApp',
        href: buildWhatsAppUrl(
          'Hi Dilux! I explored your 3D portfolio and would love to discuss a video project.'
        ),
        external: true,
      },
    };
  }

  // --- 6. Deep Video Editing Knowledge ---
  if (q.includes('j-cut') || q.includes('j cut') || q.includes('l-cut') || q.includes('l cut')) {
    return {
      text: 'J-Cut vs L-Cut:\n• J-Cut: Audio from the NEXT scene starts BEFORE the video cuts — builds seamless curiosity.\n• L-Cut: Audio from the CURRENT scene keeps playing AFTER the video cuts — feels natural for dialogue & reactions.\nEditors use them constantly so cuts feel invisible!',
    };
  }

  if (
    q.includes('match cut') ||
    q.includes('jump cut') ||
    q.includes('whip pan') ||
    q.includes('transition') ||
    q.includes('speed ramp')
  ) {
    return {
      text: 'Pro Cut & Transition Tips:\n• Match Cut: Align similar shape/motion across two shots for cinema magic.\n• Speed Ramp: Ramp 100% → 400% → 100% right around the motion peak with directional blur.\n• Jump Cut: Keep it intentional for energy — avoid accidental tiny reframes.\n• Best rule: A clean hard cut timed to sound/action beats 99% of flashy plug-in transitions.',
    };
  }

  if (
    q.includes('fps') ||
    q.includes('frame rate') ||
    q.includes('shutter') ||
    q.includes('slow mo') ||
    q.includes('motion blur')
  ) {
    return {
      text: 'Frame Rate & Shutter Guide:\n• 24fps — Classic cinema look & natural motion blur.\n• 30fps — Clean broadcast, tech & corporate style.\n• 60fps / 120fps — Shoot here for silky 2× or 4× slow motion on a 24fps timeline.\n• 180° Shutter Rule: Keep shutter speed at 2× your fps (e.g., 1/48s at 24fps, 1/120s at 60fps).',
    };
  }

  if (
    q.includes('export') ||
    q.includes('codec') ||
    q.includes('bitrate') ||
    q.includes('h.264') ||
    q.includes('h264') ||
    q.includes('h.265') ||
    q.includes('hevc') ||
    q.includes('prores') ||
    q.includes('reels') ||
    q.includes('youtube') ||
    q.includes('tiktok') ||
    q.includes('instagram')
  ) {
    return {
      text: 'Best Export Settings Cheat Sheet:\n• YouTube 4K: H.264/H.265 · MP4 · 45–60 Mbps VBR 2-pass · AAC 320 kbps · 48kHz.\n• Instagram Reels / TikTok: 1080×1920 (9:16) · 30fps · 15–20 Mbps H.264 (avoid over-sharpness!).\n• Client / Color Master: ProRes 422 HQ or ProRes 4444 (for alpha/graphics).\n• Broadcast / Cinema: IMF / DCP / DNxHR HQX.',
    };
  }

  if (
    q.includes('log') ||
    q.includes('raw') ||
    q.includes('lut') ||
    q.includes('rec 709') ||
    q.includes('rec.709') ||
    q.includes('halation') ||
    q.includes('grain') ||
    q.includes('vectorscope') ||
    q.includes('skin tone') ||
    q.includes('color space')
  ) {
    return {
      text: 'Color Grading Fundamentals:\n• LOG vs RAW: LOG bakes flat contrast into compressed video; RAW preserves full sensor flexibility.\n• Always do Color Management FIRST (e.g., ACEScct or CST → Rec.709) before creative LUTs.\n• Skin tones should sit right along the Vectorscope skin-tone line.\n• Halation (warm glow around highlights) + fine 35mm grain instantly removes that harsh “digital” video look.',
    };
  }

  if (
    q.includes('lufs') ||
    q.includes('audio') ||
    q.includes('sound') ||
    q.includes('music') ||
    q.includes('sfx') ||
    q.includes('eq') ||
    q.includes('compression')
  ) {
    return {
      text: 'Audio Mixing Targets for Editors:\n• YouTube / Web / Social: -14 LUFS integrated, -1 dB true peak.\n• Broadcast (EBU R128): -23 LUFS.\n• Dialogue peak sweet spot: -12 dB to -6 dB.\n• Layering tip: Pair every hard cut or speed ramp with a subtle riser + low hit + whoosh — viewers feel it more than they hear it!',
    };
  }

  if (
    q.includes('hook') ||
    q.includes('retention') ||
    q.includes('b-roll') ||
    q.includes('storytelling') ||
    q.includes('tips') ||
    q.includes('advice')
  ) {
    return {
      text: 'High-Retention Editing Formula:\n1. First 3 seconds: Open mid-action or with a bold visual/sound hook (no slow logo intros!).\n2. Cut every 2–4s on energy changes, adding visual pattern interrupts (B-roll, crop-in, kinetic text).\n3. Edit audio FIRST — if it feels gripping with your eyes closed, the cut works.\n4. Give emotional moments room to breathe before dropping the next beat.',
    };
  }

  if (
    q.includes('proxy') ||
    q.includes('pc') ||
    q.includes('ram') ||
    q.includes('gpu') ||
    q.includes('laptop') ||
    q.includes('specs') ||
    q.includes('lag')
  ) {
    return {
      text: 'Smooth Editing Performance Tips:\n• Always cut heavy 4K/8K footage using 1080p ProRes Proxy or DNxHR LB proxies.\n• Recommended sweet spot: 32–64 GB RAM, fast NVMe SSD for cache/scratch disk, modern RTX/Apple Silicon GPU.\n• Clear media cache monthly and keep OS + project files on separate drives when possible!',
    };
  }

  // --- 7. Portfolio-Specific Knowledge ---
  if (
    q.includes('who') ||
    q.includes('about') ||
    q.includes('dilux') ||
    q.includes('experience') ||
    q.includes('bio')
  ) {
    return {
      text: 'Dilux Antany is a senior video editor, colorist, and motion finisher with 6+ years of experience and 140+ delivered cuts across commercials, music films, trailers, documentaries, and broadcast masters — working worldwide remotely.',
      action: {
        label: 'View Featured Projects',
        href: '/projects',
      },
    };
  }

  if (
    q.includes('premiere') ||
    q.includes('pr ') ||
    q === 'pr' ||
    q.includes('offline') ||
    q.includes('pacing')
  ) {
    return {
      text: 'Premiere Pro (Offline Assembly & Pacing): Sub-frame match edits, beat-locked music sync, proxy 1080p workflow, tight 0–3s hooks, and stem-synced story arcs.',
    };
  }

  if (
    q.includes('davinci') ||
    q.includes('resolve') ||
    q.includes('color') ||
    q.includes('grade') ||
    q.includes('aces')
  ) {
    return {
      text: 'DaVinci Resolve (Look Dev & Color Grading): Full ACEScct 1.3 pipeline, serial + parallel node trees, balanced skin tones, halation & 35mm grain, and 2383 film print emulation mastered for HDR10+ & Rec.709.',
    };
  }

  if (
    q.includes('after effects') ||
    q.includes('ae') ||
    q.includes('motion') ||
    q.includes('vfx') ||
    q.includes('cleanup') ||
    q.includes('kinetic') ||
    q.includes('keyframe') ||
    q.includes('bezier') ||
    q.includes('roto')
  ) {
    return {
      text: 'After Effects (Motion Design & Cleanups): 32-bit linear compositing, custom easy-ease bezier curves, kinetic typography systems, planar + 3D camera tracking, roto, and invisible paintouts.',
    };
  }

  if (
    q.includes('avid') ||
    q.includes('broadcast') ||
    q.includes('long-form') ||
    q.includes('nexis') ||
    q.includes('qc')
  ) {
    return {
      text: 'Avid Media Composer (Long-Form & Broadcast Finish): Multi-reel feature pipelines, shared NEXIS turnovers (AAF/EDL/XML), EBU R128 loudness (-14 LUFS) QC, and IMF / ProRes 4444 final delivery.',
    };
  }

  if (q.includes('software') || q.includes('stack') || q.includes('tool')) {
    return {
      text: 'Dilux’s core 4-tool finishing pipeline:\n• Premiere Pro — Offline Assembly & Pacing\n• DaVinci Resolve — ACEScct Look Dev & Color\n• After Effects — 32-bit Motion & Cleanups\n• Avid Media Composer — Long-Form & Broadcast QC\nPlus Fairlight/Audition for SFX & -14 LUFS mixes.',
    };
  }

  if (q.includes('discipline') || q.includes('service') || q.includes('offer')) {
    return {
      text: 'Six core disciplines under one timeline:\n01. Offline Assembly & Pacing (Pr)\n02. Look Dev & Color Grading (DaVinci)\n03. Motion Design & Cleanups (Ae)\n04. Long-Form & Broadcast Finish (Avid)\n05. Sound Design & Rhythm Mix (-14 LUFS)\n06. Cutdowns & Master Delivery (16:9 / 9:16 / 1:1 / DCP).',
    };
  }

  if (
    q.includes('project') ||
    q.includes('work') ||
    q.includes('reel') ||
    q.includes('portfolio') ||
    q.includes('sample')
  ) {
    const sampleNames = ALL_PROJECTS.slice(0, 4)
      .map((p) => `${p.index}. ${p.title} (${p.category})`)
      .join('\n');
    return {
      text: `There are ${ALL_PROJECTS.length} curated cuts in the archive, including:\n${sampleNames}\n…and 4 more covering color grading, commercials, music films & docs.`,
      action: {
        label: 'Open All Projects (3D)',
        href: '/projects',
      },
    };
  }

  if (
    q.includes('price') ||
    q.includes('rate') ||
    q.includes('cost') ||
    q.includes('budget') ||
    q.includes('turnaround') ||
    q.includes('fast') ||
    q.includes('deadline')
  ) {
    return {
      text: 'First offline assembly typically delivers in 48 hours depending on raw footage volume. Rates scale cleanly by runtime, format (commercial / music film / trailer / doc), and whether you need full color + motion + sound. Share your brief on WhatsApp for a custom quote!',
      action: {
        label: 'Get Quote on WhatsApp',
        href: buildWhatsAppUrl(
          'Hi Dilux! Can I get a quote & turnaround estimate for my upcoming edit?'
        ),
        external: true,
      },
    };
  }

  if (q.includes('hi') || q.includes('hello') || q.includes('hey') || q.includes('yo')) {
    return {
      text: 'Hey! 😄 I’m Dilux AI. Ask me about video editing (J-cuts, LUTs, export settings, LUFS, frame rates), a joke, fun facts, quick math, or anything about Dilux Antany’s portfolio!',
    };
  }

  // --- 8. Helpful Fallback ---
  return {
    text: `Good question! I can help with:\n• Video editing knowledge (J-cuts, export settings, color grading, LUFS, frame rates, proxies)\n• Fun stuff (tell me a joke, fun fact, quick math, current time/date)\n• Dilux Antany’s portfolio (software stack, 6 disciplines, 8 projects, pricing & WhatsApp)\n\nTry asking one of those — or message Dilux directly below!`,
    action: {
      label: 'Ask Dilux on WhatsApp',
      href: buildWhatsAppUrl(`Hi Dilux! Quick question: ${rawInput}`),
      external: true,
    },
  };
}

export default function PortfolioChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: 'bot',
      text: 'Hey! I’m Dilux Antany’s portfolio assistant. Ask me anything about his edits, software stack, 6 disciplines, turnaround, or contact options.',
    },
  ]);

  const idRef = useRef(1);
  const botStateRef = useRef({ jokeIdx: 0, factIdx: 0 });
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing, open]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: ++idRef.current,
      sender: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    window.setTimeout(() => {
      const reply = getBotReply(trimmed, botStateRef.current);
      setMessages((prev) => [
        ...prev,
        {
          id: ++idRef.current,
          sender: 'bot',
          ...reply,
        },
      ]);
      setTyping(false);
    }, 360);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-[90] flex flex-col items-end gap-3">
      {/* Chat Drawer Panel */}
      <AnimatePresence>
        {open && (
          <motion.section
            data-modal="true"
            role="dialog"
            aria-label="Dilux Antany Portfolio Assistant"
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="w-[calc(100vw-2rem)] max-w-[380px] h-[500px] max-h-[72dvh] rounded-3xl border border-white/15 bg-[#080A12]/95 backdrop-blur-2xl shadow-[0_32px_90px_-16px_rgba(0,0,0,0.92),0_0_40px_-18px_rgba(0,229,255,0.45)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 bg-white/[0.03]">
              <div className="flex items-center gap-3">
                <div className="relative w-9 h-9 rounded-full overflow-hidden ring-2 ring-cyan-400/60 shrink-0">
                  <img
                    src="/profile.jpg"
                    alt="Dilux Antany"
                    className="w-full h-full object-cover object-top"
                  />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#080A12]" />
                </div>
                <div className="leading-tight">
                  <div className="flex items-center gap-1.5 font-display font-bold text-sm text-white">
                    Dilux AI
                    <Sparkles className="w-3 h-3 text-cyan-300" />
                  </div>
                  <span className="font-mono text-[9px] tracking-[0.18em] text-emerald-300 uppercase">
                    Full Portfolio Knowledge
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center bg-white/5 border border-white/10 text-zinc-300 hover:bg-white/15 hover:text-white transition"
                aria-label="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                      msg.sender === 'user'
                        ? 'bg-gradient-to-r from-cyan-400 to-violet-400 text-black font-medium rounded-br-sm'
                        : 'bg-white/[0.06] border border-white/10 text-zinc-200 rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.action &&
                    (msg.action.external ? (
                      <a
                        href={msg.action.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-400/15 border border-emerald-400/40 text-emerald-200 font-mono text-[10px] tracking-[0.12em] uppercase hover:bg-emerald-400/25 transition"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
                        {msg.action.label}
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                    ) : (
                      <Link
                        href={msg.action.href}
                        onClick={() => setOpen(false)}
                        className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-400/15 border border-cyan-400/40 text-cyan-200 font-mono text-[10px] tracking-[0.12em] uppercase hover:bg-cyan-400/25 transition"
                      >
                        {msg.action.label}
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    ))}
                </div>
              ))}

              {typing && (
                <div className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-white/[0.06] border border-white/10">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-bounce" />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-violet-300 animate-bounce"
                    style={{ animationDelay: '0.12s' }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-fuchsia-300 animate-bounce"
                    style={{ animationDelay: '0.24s' }}
                  />
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Quick Prompt Chips */}
            <div className="px-3.5 py-2 border-t border-white/10 flex gap-1.5 overflow-x-auto no-scrollbar">
              {QUICK_PROMPTS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendMessage(chip)}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/12 font-mono text-[10px] text-zinc-300 hover:border-cyan-400/50 hover:text-white transition"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSubmit}
              className="p-3 border-t border-white/10 flex items-center gap-2 bg-black/40"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about tools, projects, rates…"
                className="flex-1 px-3.5 py-2.5 rounded-full bg-white/[0.06] border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-cyan-400/60"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="w-9 h-9 rounded-full flex items-center justify-center bg-gradient-to-br from-cyan-300 to-violet-400 text-black hover:brightness-110 transition shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Action Row: Direct WhatsApp Logo + Ask Dilux AI (compact circles on mobile) */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <a
          href={buildWhatsAppUrl(
            'Hi Dilux! I visited your portfolio and would like to discuss a project.'
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contact Dilux Antany on WhatsApp"
          title="Chat on WhatsApp"
          className="flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-6px_rgba(37,211,102,0.75)] border border-white/25 transition-all hover:scale-110 hover:brightness-110"
        >
          <WhatsAppIcon className="w-5 h-5 sm:w-6 sm:h-6" />
        </a>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={open ? 'Close portfolio chatbot' : 'Open portfolio chatbot'}
          className="group relative inline-flex items-center justify-center gap-2.5 w-11 h-11 sm:w-auto sm:h-auto sm:pl-3.5 sm:pr-4 sm:py-3 rounded-full border border-cyan-400/40 bg-[#0A0C16]/90 backdrop-blur-xl text-white shadow-[0_12px_40px_-8px_rgba(0,229,255,0.45)] transition-all hover:scale-105 hover:border-cyan-300"
        >
          <span className="relative flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-cyan-300 to-violet-400 text-black">
            {open ? <X className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
          </span>
          <span className="hidden sm:inline font-mono text-[11px] font-semibold tracking-[0.12em] uppercase">
            {open ? 'Close' : 'Ask Dilux AI'}
          </span>
        </button>
      </div>
    </div>
  );
}
