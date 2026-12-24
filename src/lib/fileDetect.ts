import type { DetectedFile, FileKind } from '../types';

interface SignatureRule {
  label: string;
  mime: string;
  kind: FileKind;
  match: (b: Uint8Array) => boolean;
}

const ascii = (b: Uint8Array, start: number, len: number) =>
  String.fromCharCode(...b.slice(start, start + len));

const SIGNATURES: SignatureRule[] = [
  { label: 'PNG Image', mime: 'image/png', kind: 'image', match: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  { label: 'JPEG Image', mime: 'image/jpeg', kind: 'image', match: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { label: 'GIF Image', mime: 'image/gif', kind: 'image', match: (b) => ascii(b, 0, 4) === 'GIF8' },
  { label: 'WebP Image', mime: 'image/webp', kind: 'image', match: (b) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WEBP' },
  { label: 'BMP Image', mime: 'image/bmp', kind: 'image', match: (b) => b[0] === 0x42 && b[1] === 0x4d },
  { label: 'ICO Icon', mime: 'image/x-icon', kind: 'image', match: (b) => b[0] === 0x00 && b[1] === 0x00 && b[2] === 0x01 && b[3] === 0x00 },
  { label: 'TIFF Image', mime: 'image/tiff', kind: 'image', match: (b) => (b[0] === 0x49 && b[1] === 0x49 && b[2] === 0x2a && b[3] === 0x00) || (b[0] === 0x4d && b[1] === 0x4d && b[2] === 0x00 && b[3] === 0x2a) },
  {
    label: 'HEIC / HEIF Image',
    mime: 'image/heic',
    kind: 'heic',
    match: (b) => ascii(b, 4, 4) === 'ftyp' && ['heic', 'heix', 'hevc', 'hevx', 'heim', 'mif1', 'msf1'].includes(ascii(b, 8, 4))
  },
  {
    label: 'AVIF Image',
    mime: 'image/avif',
    kind: 'image',
    match: (b) => ascii(b, 4, 4) === 'ftyp' && ['avif', 'avis'].includes(ascii(b, 8, 4))
  },
  { label: 'PDF Document', mime: 'application/pdf', kind: 'pdf', match: (b) => ascii(b, 0, 5) === '%PDF-' },
  { label: 'ZIP Archive', mime: 'application/zip', kind: 'zip', match: (b) => b[0] === 0x50 && b[1] === 0x4b && (b[2] === 0x03 || b[2] === 0x05 || b[2] === 0x07) },
  { label: 'GZIP Archive', mime: 'application/gzip', kind: 'zip', match: (b) => b[0] === 0x1f && b[1] === 0x8b },
  { label: 'MP3 Audio', mime: 'audio/mpeg', kind: 'audio', match: (b) => ascii(b, 0, 3) === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) },
  { label: 'WAV Audio', mime: 'audio/wav', kind: 'audio', match: (b) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WAVE' },
  { label: 'FLAC Audio', mime: 'audio/flac', kind: 'audio', match: (b) => ascii(b, 0, 4) === 'fLaC' },
  { label: 'OGG Media', mime: 'audio/ogg', kind: 'audio', match: (b) => ascii(b, 0, 4) === 'OggS' },
  { label: 'MP4 / MOV Video', mime: 'video/mp4', kind: 'video', match: (b) => ascii(b, 4, 4) === 'ftyp' },
  { label: 'WebM / MKV Video', mime: 'video/webm', kind: 'video', match: (b) => b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3 },
  { label: 'AVI Video', mime: 'video/x-msvideo', kind: 'video', match: (b) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'AVI ' },
  { label: 'WOFF2 Font', mime: 'font/woff2', kind: 'font', match: (b) => ascii(b, 0, 4) === 'wOF2' },
  { label: 'WOFF Font', mime: 'font/woff', kind: 'font', match: (b) => ascii(b, 0, 4) === 'wOFF' },
  { label: 'OpenType Font', mime: 'font/otf', kind: 'font', match: (b) => ascii(b, 0, 4) === 'OTTO' },
  { label: 'TrueType Font', mime: 'font/ttf', kind: 'font', match: (b) => b[0] === 0x00 && b[1] === 0x01 && b[2] === 0x00 && b[3] === 0x00 },
  { label: 'SQLite Database', mime: 'application/x-sqlite3', kind: 'any', match: (b) => ascii(b, 0, 15) === 'SQLite format 3' },
  { label: 'WebAssembly Binary', mime: 'application/wasm', kind: 'any', match: (b) => b[0] === 0x00 && b[1] === 0x61 && b[2] === 0x73 && b[3] === 0x6d }
];

export function detectByExtension(ext: string): { kind: FileKind; label: string } | null {
  switch (ext.toLowerCase()) {
    case 'png': case 'jpg': case 'jpeg': case 'webp': case 'gif': case 'bmp': case 'ico': case 'avif': case 'tiff':
      return { kind: 'image', label: `${ext.toUpperCase()} Image` };
    case 'heic': case 'heif':
      return { kind: 'heic', label: 'HEIC Image' };
    case 'svg':
      return { kind: 'svg', label: 'SVG Vector Graphic' };
    case 'pdf':
      return { kind: 'pdf', label: 'PDF Document' };
    case 'mp3': case 'wav': case 'ogg': case 'm4a': case 'flac': case 'aac': case 'opus':
      return { kind: 'audio', label: `${ext.toUpperCase()} Audio` };
    case 'mp4': case 'webm': case 'mov': case 'mkv': case 'avi': case 'm4v':
      return { kind: 'video', label: `${ext.toUpperCase()} Video` };
    case 'zip': case 'docx': case 'xlsx': case 'pptx': case 'epub': case 'jar':
      return { kind: 'zip', label: ext === 'zip' ? 'ZIP Archive' : `${ext.toUpperCase()} (ZIP Container)` };
    case 'json': case 'geojson': case 'har':
      return { kind: 'json', label: 'JSON Data' };
    case 'csv': case 'tsv':
      return { kind: 'csv', label: `${ext.toUpperCase()} Spreadsheet` };
    case 'xml': case 'rss': case 'atom': case 'xhtml':
      return { kind: 'xml', label: 'XML Document' };
    case 'yaml': case 'yml':
      return { kind: 'yaml', label: 'YAML Config' };
    case 'md': case 'markdown': case 'mdx':
      return { kind: 'markdown', label: 'Markdown Document' };
    case 'srt': case 'vtt':
      return { kind: 'subtitle', label: `${ext.toUpperCase()} Subtitles` };
    case 'ttf': case 'otf': case 'woff': case 'woff2':
      return { kind: 'font', label: `${ext.toUpperCase()} Font` };
    case 'txt': case 'log': case 'env': case 'ini': case 'toml': case 'sql': case 'js': case 'ts': case 'tsx': case 'jsx': case 'css': case 'html': case 'py':
      return { kind: 'text', label: `${ext.toUpperCase()} Text / Code` };
    default:
      return null;
  }
}

export async function inspectFile(file: File): Promise<DetectedFile> {
  const buf = new Uint8Array(await file.slice(0, 64).arrayBuffer());
  const ext = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : '';
  const sig = SIGNATURES.find((r) => r.match(buf));
  const byExt = detectByExtension(ext);

  if (sig) {
    // Distinguish Office/ZIP by extension when helpful
    if (sig.kind === 'zip' && ['docx', 'xlsx', 'pptx', 'epub', 'jar'].includes(ext)) {
      return { file, kind: 'zip', detectedMime: file.type || sig.mime, signatureLabel: `${ext.toUpperCase()} (ZIP Container)`, extension: ext };
    }
    return {
      file,
      kind: sig.kind,
      detectedMime: sig.mime,
      signatureLabel: sig.label,
      extension: ext
    };
  }

  // Check if SVG or text-based
  const looksText = buf.length > 0 && Array.from(buf).every((c) => c === 9 || c === 10 || c === 13 || (c >= 32 && c <= 126) || c >= 128);
  if (ext === 'svg' || (looksText && new TextDecoder().decode(buf).trimStart().startsWith('<svg'))) {
    return { file, kind: 'svg', detectedMime: 'image/svg+xml', signatureLabel: 'SVG Vector Graphic', extension: ext || 'svg' };
  }

  if (byExt) {
    return { file, kind: byExt.kind, detectedMime: file.type || 'application/octet-stream', signatureLabel: byExt.label, extension: ext };
  }

  if (looksText) {
    const sample = await file.slice(0, 4096).text();
    const trimmed = sample.trimStart();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      return { file, kind: 'json', detectedMime: 'application/json', signatureLabel: 'JSON Text', extension: ext, textPreview: sample.slice(0, 200) };
    }
    if (trimmed.startsWith('<?xml') || trimmed.startsWith('<html') || trimmed.startsWith('<!doctype')) {
      return { file, kind: 'xml', detectedMime: 'text/xml', signatureLabel: 'Markup / XML', extension: ext, textPreview: sample.slice(0, 200) };
    }
    return { file, kind: 'text', detectedMime: file.type || 'text/plain', signatureLabel: 'Plain Text', extension: ext, textPreview: sample.slice(0, 200) };
  }

  return { file, kind: 'any', detectedMime: file.type || 'application/octet-stream', signatureLabel: 'Binary File', extension: ext };
}
