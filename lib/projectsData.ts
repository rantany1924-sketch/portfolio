export type ProjectCategory =
  | 'All'
  | 'Commercial'
  | 'Music Film'
  | 'Color Grade'
  | 'Motion Design'
  | 'Trailer'
  | 'Documentary';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  client: string;
  category: Exclude<ProjectCategory, 'All'>;
  tool: string;
  role: string;
  duration: string;
  aspect: string;
  year: string;
  summary: string;
  tags: string[];
  accentHex: string;
  secondaryHex: string;
  visualPattern: 'bars' | 'rings' | 'grid' | 'streak' | 'scopes' | 'wave';
  featured?: boolean;
}

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Commercial',
  'Music Film',
  'Color Grade',
  'Motion Design',
  'Trailer',
  'Documentary',
];

export const ALL_PROJECTS: ProjectItem[] = [
  {
    id: 'apex-launch',
    index: '01',
    title: 'APEX — Global Launch',
    client: 'Velocity Labs',
    category: 'Commercial',
    tool: 'Premiere Pro',
    role: 'Lead Editor · Sound Sync',
    duration: '01:12',
    aspect: '2.39:1',
    year: '2026',
    summary:
      'High-velocity product reveal cut to percussive sub-bass hits with invisible speed-ramp transitions and razor-tight rhythm pacing.',
    tags: ['Match Cuts', 'Sound Sync', 'Offline + Online'],
    accentHex: '#9999FF',
    secondaryHex: '#7000FF',
    visualPattern: 'bars',
    featured: true,
  },
  {
    id: 'neon-drift',
    index: '02',
    title: 'NEON DRIFT',
    client: 'Kairo Records',
    category: 'Music Film',
    tool: 'DaVinci Resolve',
    role: 'Colorist · Finishing Editor',
    duration: '03:44',
    aspect: '2.00:1',
    year: '2026',
    summary:
      'Halation-rich night grade built in ACEScct with split-tone cyan shadows, neon magenta highlights, and 35mm print grain.',
    tags: ['ACEScct', 'Film Emulation', 'Halation'],
    accentHex: '#00E5FF',
    secondaryHex: '#FF6B6B',
    visualPattern: 'rings',
    featured: true,
  },
  {
    id: 'monolith-titles',
    index: '03',
    title: 'MONOLITH TITLES',
    client: 'Northframe Pictures',
    category: 'Motion Design',
    tool: 'After Effects',
    role: 'Motion Designer · Compositor',
    duration: '00:58',
    aspect: '16:9',
    year: '2025',
    summary:
      '32-bit kinetic typography sequence driven by custom bezier graph easing, 3D camera projections, and subtle chromatic split.',
    tags: ['Kinetic Type', '3D Camera', 'Compositing'],
    accentHex: '#3B82F6',
    secondaryHex: '#6366F1',
    visualPattern: 'grid',
    featured: true,
  },
  {
    id: 'nightshift-trailer',
    index: '04',
    title: 'NIGHTSHIFT',
    client: 'Harborline Films',
    category: 'Trailer',
    tool: 'Avid Media Composer',
    role: 'Trailer Editor · QC Lead',
    duration: '02:18',
    aspect: '2.39:1',
    year: '2025',
    summary:
      'Three-act theatrical trailer escalating from tense silence to rhythmic montage, delivered IMF-ready with EBU R128 broadcast QC.',
    tags: ['Trailer Arc', 'Multi-Reel', 'Broadcast QC'],
    accentHex: '#C084FC',
    secondaryHex: '#9333EA',
    visualPattern: 'streak',
    featured: true,
  },
  {
    id: 'solaris-anthem',
    index: '05',
    title: 'SOLARIS ANTHEM',
    client: 'Helios Apparel',
    category: 'Color Grade',
    tool: 'DaVinci Resolve',
    role: 'Senior Colorist',
    duration: '01:45',
    aspect: '16:9',
    year: '2025',
    summary:
      'Warm desert golden-hour look development paired with fluid skin-tone isolation and theatrical contrast curve sculpting.',
    tags: ['Look Dev', 'Shot Match', 'HDR10+'],
    accentHex: '#FF6B6B',
    secondaryHex: '#FBBF24',
    visualPattern: 'scopes',
  },
  {
    id: 'pulse-doc',
    index: '06',
    title: 'PULSE: AFTER HOURS',
    client: 'Framecraft Originals',
    category: 'Documentary',
    tool: 'Premiere Pro',
    role: 'Story Editor · Dialogue Mix',
    duration: '06:20',
    aspect: '1.85:1',
    year: '2025',
    summary:
      'Intimate character-led documentary woven from 14 hours of verité footage, sculpted around natural breath and ambient score.',
    tags: ['Story Edit', 'Dialogue Mix', 'Social Cuts'],
    accentHex: '#34D399',
    secondaryHex: '#00E5FF',
    visualPattern: 'wave',
  },
  {
    id: 'chroma-campaign',
    index: '07',
    title: 'CHROMA — Studio Series',
    client: 'Obsidian Audio',
    category: 'Commercial',
    tool: 'After Effects',
    role: 'Editor · Cleanup Artist',
    duration: '00:45',
    aspect: '9:16',
    year: '2026',
    summary:
      'Fast-turnaround social launch cut featuring planar screen replacements, speed-ramped macro shots, and punchy SFX beds.',
    tags: ['Vertical 9:16', 'Planar Track', 'SFX Mix'],
    accentHex: '#A78BFA',
    secondaryHex: '#00E5FF',
    visualPattern: 'bars',
  },
  {
    id: 'echo-session',
    index: '08',
    title: 'ECHO: Live Session 04',
    client: 'Subwave Collective',
    category: 'Music Film',
    tool: 'DaVinci Resolve',
    role: 'Multi-Cam Editor · Colorist',
    duration: '04:16',
    aspect: '2.39:1',
    year: '2026',
    summary:
      'Four-camera live performance synced seamlessly to mastered stems and graded with bold tungsten-to-cyan studio contrast.',
    tags: ['Multi-Cam', 'Stem Sync', 'Print LUT'],
    accentHex: '#22D3EE',
    secondaryHex: '#C084FC',
    visualPattern: 'rings',
  },
];

export const FEATURED_PROJECTS = ALL_PROJECTS.filter((p) => p.featured);
