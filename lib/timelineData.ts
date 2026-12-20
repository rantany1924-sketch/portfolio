export type SoftwareId = 'hero' | 'about' | 'pr' | 'davinci' | 'ae' | 'avid';

export interface TimelineStop {
  id: SoftwareId;
  index: number;
  /** Exact scroll progress target in [0, 1] */
  offset: number;
  /** Which side the HUD text panel sits on (3D object sits on the opposite side!) */
  textSide: 'left' | 'right';
  /** Timecode label displayed in the right-edge scrub indicator */
  timecode: string;
  /** Short badge code for the 3D glassmorphic tile & HUD */
  shortCode: string;
  /** Full display name */
  name: string;
  /** Role / stage tag */
  eyebrow: string;
  /** Editorial stage headline */
  title: string;
  /** Supporting description */
  description: string;
  /** Key workflow highlights */
  tags: string[];
  /** Primary neon accent hex (drives 3D pointLight & HUD accents) */
  accentHex: string;
  /** Secondary gradient/rim hex */
  secondaryHex: string;
  /** Tertiary hex (used for DaVinci triad) */
  tertiaryHex?: string;
  /** Subtle badge micro-text rendered into the CanvasTexture */
  textureMeta: string;
  /** Technical specs line shown in the HUD card */
  specs: { label: string; value: string }[];
  /** Keyframe / visual flavor used by HUD accents */
  visualMode: 'hero' | 'about' | 'waveform' | 'nodes' | 'keyframes' | 'broadcast';
}

export const TIMELINE_STOPS: TimelineStop[] = [
  {
    id: 'hero',
    index: 0,
    offset: 0.0,
    textSide: 'left',
    timecode: '00:00:00',
    shortCode: 'INTRO',
    name: 'Dilux Antany',
    eyebrow: 'DILUX ANTANY · VIDEO EDITOR & COLORIST',
    title: 'CUTTING STORY INTO RHYTHM.',
    description:
      'Narrative trailers, commercial spots, and kinetic music films sculpted frame-by-frame — from rough assembly to final theatrical master.',
    tags: ['Commercial', 'Music Film', 'Trailer', 'Broadcast'],
    accentHex: '#00E5FF',
    secondaryHex: '#7000FF',
    tertiaryHex: '#C084FC',
    textureMeta: 'SUITE 01 // 24.000 FPS',
    specs: [
      { label: 'OUTPUT', value: '4K DCI / HDR10+' },
      { label: 'TURNAROUND', value: '48H OFFLINE' },
      { label: 'AVAILABILITY', value: 'WORLDWIDE' },
    ],
    visualMode: 'hero',
  },
  {
    id: 'about',
    index: 1,
    offset: 0.18,
    textSide: 'right',
    timecode: '00:01:00',
    shortCode: 'ABOUT',
    name: 'About Dilux',
    eyebrow: 'ABOUT · BEHIND THE TIMELINE',
    title: 'Obsessed With Pacing, Tone & Impact.',
    description:
      'I’m Dilux Antany — a video editor, colorist, and motion finisher crafting visceral edits that feel effortless on the surface and razor-sharp underneath. Every frame earns its place through sound design, rhythm, and cohesive filmic color.',
    tags: ['Story First', 'Beat-Synced', 'Color Science', 'Sound Design'],
    accentHex: '#22D3EE',
    secondaryHex: '#A855F7',
    tertiaryHex: '#FF6B6B',
    textureMeta: 'DILUX ANTANY // PROFILE',
    specs: [
      { label: 'EXPERIENCE', value: '6+ YEARS' },
      { label: 'DELIVERED', value: '140+ CUTS' },
      { label: 'PIPELINE', value: 'FULL POST' },
    ],
    visualMode: 'about',
  },
  {
    id: 'pr',
    index: 2,
    offset: 0.37,
    textSide: 'right',
    timecode: '00:02:00',
    shortCode: 'Pr',
    name: 'Premiere Pro',
    eyebrow: '01 · OFFLINE ASSEMBLY & PACING',
    title: 'Offline Assembly & Pacing',
    description:
      'Tight narrative cuts, razor-sharp match edits, and beat-locked music sync that keep viewers leaning forward from frame one to the final hit.',
    tags: ['Cuts', 'Rhythm', 'Music Sync', 'Story Arc'],
    accentHex: '#9999FF',
    secondaryHex: '#7000FF',
    textureMeta: 'ADOBE · V24 // TIMELINE',
    specs: [
      { label: 'PRECISION', value: 'SUB-FRAME' },
      { label: 'WORKFLOW', value: 'PROXY 1080P' },
      { label: 'AUDIO', value: 'STEM SYNC' },
    ],
    visualMode: 'waveform',
  },
  {
    id: 'davinci',
    index: 3,
    offset: 0.56,
    textSide: 'left',
    timecode: '00:03:00',
    shortCode: 'DaVinci',
    name: 'DaVinci Resolve',
    eyebrow: '02 · LOOK DEV & COLOR GRADING',
    title: 'Look Dev & Color Grading',
    description:
      'Node-based look architecture, halation and grain modeling, and tactile film emulation calibrated for cinema projection and HDR mastering.',
    tags: ['Nodes', 'Film Emulation', 'ACEScct', 'Shot Match'],
    accentHex: '#00E5FF',
    secondaryHex: '#FF6B6B',
    tertiaryHex: '#FBBF24',
    textureMeta: 'RESOLVE 19 // COLOR PIPE',
    specs: [
      { label: 'PIPELINE', value: 'ACES 1.3' },
      { label: 'NODES', value: 'SERIAL + PARALLEL' },
      { label: 'PRINT LUT', value: '2383 EMULATION' },
    ],
    visualMode: 'nodes',
  },
  {
    id: 'ae',
    index: 4,
    offset: 0.75,
    textSide: 'right',
    timecode: '00:04:00',
    shortCode: 'Ae',
    name: 'After Effects',
    eyebrow: '03 · MOTION DESIGN & CLEANUPS',
    title: 'Motion Design & Cleanups',
    description:
      'Sculpted bezier keyframes, kinetic typography systems, planar screen replacements, and invisible paintouts that elevate every edit seamlessly.',
    tags: ['Keyframes', 'Kinetic Type', 'Roto & Cleanup', 'Compositing'],
    accentHex: '#3B82F6',
    secondaryHex: '#6366F1',
    textureMeta: 'AFTER EFFECTS // 32-BIT',
    specs: [
      { label: 'DEPTH', value: '32-BPC LINEAR' },
      { label: 'TRACKING', value: 'PLANAR + 3D CAM' },
      { label: 'CURVES', value: 'CUSTOM EASE' },
    ],
    visualMode: 'keyframes',
  },
  {
    id: 'avid',
    index: 5,
    offset: 0.93,
    textSide: 'left',
    timecode: '00:05:00',
    shortCode: 'Avid',
    name: 'Avid Media Composer',
    eyebrow: '04 · LONG-FORM & BROADCAST FINISH',
    title: 'Long-Form & Broadcast Finish',
    description:
      'Rock-solid multi-reel feature pipelines, shared NEXIS turnovers, strict broadcast QC, and frame-accurate masters ready for theatrical delivery.',
    tags: ['Long-Form', 'Broadcast QC', 'Multi-Reel', 'Master Delivery'],
    accentHex: '#C084FC',
    secondaryHex: '#9333EA',
    tertiaryHex: '#E879F9',
    textureMeta: 'MEDIA COMPOSER // NEXIS',
    specs: [
      { label: 'DELIVERY', value: 'IMF / ProRes 4444' },
      { label: 'TURNOVER', value: 'AAF / EDL / XML' },
      { label: 'COMPLIANCE', value: 'EBU R128 QC' },
    ],
    visualMode: 'broadcast',
  },
];

export const SOFTWARE_STOPS = TIMELINE_STOPS.filter(
  (s) => s.id !== 'hero' && s.id !== 'about'
);

export function formatFullTimecode(offset: number): string {
  const clamped = Math.max(0, Math.min(1, offset));
  const totalSeconds = Math.min(300, clamped * 300);
  if (totalSeconds >= 299.9) return '00:05:00';
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `00:${pad(mins)}:${pad(secs)}`;
}

export function getActiveStopIndex(offset: number): number {
  const clamped = Math.max(0, Math.min(1, offset));
  if (clamped >= 0.84) return 5;
  let closestIdx = 0;
  let minDist = Infinity;
  for (let i = 0; i < TIMELINE_STOPS.length; i++) {
    const dist = Math.abs(clamped - TIMELINE_STOPS[i].offset);
    if (dist < minDist) {
      minDist = dist;
      closestIdx = i;
    }
  }
  return closestIdx;
}

/**
 * Returns a smooth [0..1] opacity weight for each timeline stop HUD panel
 * so panels crossfade seamlessly and glide from alternating sides.
 */
export function getStopPanelWeight(offset: number, stopIndex: number): number {
  const c = Math.max(0, Math.min(1, offset));
  const stop = TIMELINE_STOPS[stopIndex];
  if (!stop) return 0;

  if (stopIndex === 0) {
    if (c <= 0.03) return 1;
    if (c >= 0.125) return 0;
    return 1 - smoothstep(0.03, 0.125, c);
  }
  if (stopIndex === TIMELINE_STOPS.length - 1) {
    if (c <= 0.82) return 0;
    if (c >= 0.895) return 1;
    return smoothstep(0.82, 0.895, c);
  }

  const center = stop.offset;
  const dist = Math.abs(c - center);
  const fullBand = 0.045;
  const fadeOuter = 0.105;
  if (dist <= fullBand) return 1;
  if (dist >= fadeOuter) return 0;
  return 1 - smoothstep(fullBand, fadeOuter, dist);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}
