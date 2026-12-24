import type { CategoryMeta } from '../types';

export const CATEGORIES: CategoryMeta[] = [
  { id: 'images', name: 'Images', shortName: 'Images', description: 'Convert, compress, resize, crop, HEIC, AI bg removal, passport 4×6 & mockups', icon: 'Image', accent: '#3b82f6' },
  { id: 'pdf', name: 'PDF & Documents', shortName: 'PDF', description: 'Merge, split, visual reorder, target-KB compress, sign, DOCX/EPUB/XLSX to PDF', icon: 'FileText', accent: '#ef4444' },
  { id: 'data', name: 'Data & Spreadsheets', shortName: 'Data', description: 'CSV/JSON/TSV/SQL workbench, JSONPath, XPath, schema check, stats & base convert', icon: 'Table2', accent: '#84cc16' },
  { id: 'dev', name: 'Developer & Code', shortName: 'Developer', description: 'Formatters, encoders, JWT, regex, MCP validator, AGENTS.md, cron, CIDR & cURL', icon: 'Code2', accent: '#818cf8' },
  { id: 'text', name: 'Text & Writing', shortName: 'Text', description: 'Counters, cases, line cleaners, diff, Markdown + KaTeX, ciphers & extractors', icon: 'AlignLeft', accent: '#eab308' },
  { id: 'design', name: 'Design & CSS', shortName: 'Design', description: 'Colors, OKLCH, gradients, shadows, glass, clip-path, WCAG contrast, SVG & fonts', icon: 'Palette', accent: '#ec4899' },
  { id: 'career', name: 'Career & Resume', shortName: 'Career', description: 'ATS resume checks, impact bullet scoring and cover letter audits locally', icon: 'Briefcase', accent: '#10b981' },
  { id: 'files', name: 'Files & Archives', shortName: 'Files', description: 'ZIP create/extract, magic-byte detector, hex viewer, checksums, dupes & split', icon: 'FolderArchive', accent: '#14b8a6' },
  { id: 'utils', name: 'Utilities & Calculators', shortName: 'Utilities', description: 'Unit converters, scientific calc, EMI/SIP/ROI, dates, world clock, timer & QR', icon: 'Calculator', accent: '#f97316' },
  { id: 'business', name: 'Business & Finance', shortName: 'Business', description: 'Printable invoices, freelance rate calculator & UTM campaign link builder', icon: 'Receipt', accent: '#f59e0b' },
  { id: 'social', name: 'Social & Creator', shortName: 'Social', description: 'Reels/Shorts safe-zone, LINE/Telegram/WA sticker packs, social crops & script timer', icon: 'Share2', accent: '#f43f5e' },
  { id: 'security', name: 'Security & Privacy', shortName: 'Security', description: 'Passwords, passphrases, bcrypt, MD5/SHA/HMAC, AES-GCM encryption & TOTP 2FA', icon: 'ShieldCheck', accent: '#06b6d4' },
  { id: 'media', name: 'Media (Audio & Video)', shortName: 'Media', description: 'Audio trim/WAV, FFmpeg video convert, frames, GIF, screen recorder & subtitles', icon: 'Clapperboard', accent: '#a855f7' }
];
