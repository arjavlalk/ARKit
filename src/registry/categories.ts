import type { CategoryMeta } from '../types';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'images',
    name: 'Images',
    shortName: 'Images',
    description: 'Convert, compress, resize, crop, HEIC, AI bg removal, favicons, mockups & EXIF',
    icon: 'Image',
    accent: '#4f46e5'
  },
  {
    id: 'pdf',
    name: 'PDF & Documents',
    shortName: 'PDF',
    description: 'Merge, split, rotate, reorder, watermark, sign, extract text/images & metadata',
    icon: 'FileText',
    accent: '#dc2626'
  },
  {
    id: 'dev',
    name: 'Developer & Code',
    shortName: 'Dev',
    description: 'Formatters, encoders, JWT, regex, cron, CIDR, cURL converter, UUID & chmod',
    icon: 'Code2',
    accent: '#0284c7'
  },
  {
    id: 'data',
    name: 'Data & Spreadsheets',
    shortName: 'Data',
    description: 'CSV/JSON/TSV/SQL workbench, JSONPath, XPath, schema check, stats & base convert',
    icon: 'Table2',
    accent: '#059669'
  },
  {
    id: 'design',
    name: 'Design & CSS',
    shortName: 'Design',
    description: 'Colors, OKLCH, gradients, shadows, glass, clamp(), WCAG contrast, SVG & fonts',
    icon: 'Palette',
    accent: '#db2777'
  },
  {
    id: 'text',
    name: 'Text & Writing',
    shortName: 'Text',
    description: 'Counters, cases, line cleaners, diff, Markdown + KaTeX, ciphers & extractors',
    icon: 'AlignLeft',
    accent: '#7c3aed'
  },
  {
    id: 'utils',
    name: 'Utilities & Calculators',
    shortName: 'Utilities',
    description: 'Unit converters, scientific calc, EMI/SIP/ROI, dates, world clock, timer & QR',
    icon: 'Calculator',
    accent: '#d97706'
  },
  {
    id: 'security',
    name: 'Security & Privacy',
    shortName: 'Security',
    description: 'Passwords, passphrases, MD5/SHA/HMAC, AES-GCM encryption, TOTP 2FA & tokens',
    icon: 'ShieldCheck',
    accent: '#0d9488'
  },
  {
    id: 'media',
    name: 'Media (Audio & Video)',
    shortName: 'Media',
    description: 'Audio trim/normalize/tone/WAV, FFmpeg video convert, frames, GIF & subtitles',
    icon: 'Clapperboard',
    accent: '#e11d48'
  },
  {
    id: 'files',
    name: 'Files & Archives',
    shortName: 'Files',
    description: 'ZIP create/extract, magic-byte detector, hex viewer, checksums, dupes & rename',
    icon: 'FolderArchive',
    accent: '#475569'
  },
  {
    id: 'business',
    name: 'Business & Creator',
    shortName: 'Creator',
    description: 'Invoices, freelance rates, safe-zones, social crops, script timer & Discord emotes',
    icon: 'Briefcase',
    accent: '#2563eb'
  }
];
