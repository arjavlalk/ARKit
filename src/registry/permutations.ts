import type { CategoryId, ToolDef } from '../types';

const loadImg = () => import('../tools/images/ImageWorkbench').then((m) => ({ default: m.ImageEditor }));
const loadImgPassport = () => import('../tools/images/PassportAndStickers').then((m) => ({ default: m.PassportGridMaker }));
const loadSticker = () => import('../tools/images/PassportAndStickers').then((m) => ({ default: m.StickerPackMaker }));
const loadPdfManip = () => import('../tools/pdf/PdfTools').then((m) => ({ default: m.PdfManipulate }));
const loadPdfImg = () => import('../tools/pdf/PdfTools').then((m) => ({ default: m.ImagesToPdf }));
const loadPdfRender = () => import('../tools/pdf/PdfRenderTools').then((m) => ({ default: m.PdfRenderTool }));
const loadPdfTarget = () => import('../tools/pdf/PdfTargetCompress').then((m) => ({ default: m.PdfTargetCompress }));
const loadDevFmt = () => import('../tools/dev/DevTools').then((m) => ({ default: m.CodeFormatter }));
const loadDevEnc = () => import('../tools/dev/DevTools').then((m) => ({ default: m.EncoderTool }));
const loadDevEx = (name: 'CurlConverter' | 'IdGenerator') => () =>
  import('../tools/dev/DevExtras').then((m) => ({ default: m[name] }));
const loadDevMore = (name: 'GitignoreLicenseTool') => () =>
  import('../tools/dev/DevMore').then((m) => ({ default: m[name] }));
const loadAiDev = () => import('../tools/dev/AiDevTools').then((m) => ({ default: m.AgentsMdGenerator }));
const loadData = (name: 'DataWorkbench' | 'NumberBaseConverter') => () =>
  import('../tools/data/DataTools').then((m) => ({ default: m[name] }));
const loadDesign = (name: 'ColorConverter' | 'ContrastChecker' | 'CssGenerator') => () =>
  import('../tools/design/DesignTools').then((m) => ({ default: m[name] }));
const loadDesignEx = (name: 'ColorBlindnessSim' | 'FlexGridPlayground') => () =>
  import('../tools/design/DesignExtras').then((m) => ({ default: m[name] }));
const loadDesignMore = () => import('../tools/design/DesignMore').then((m) => ({ default: m.CssPatternTool }));
const loadText = (name: 'TextCounter' | 'CaseConverter' | 'LineCleaner' | 'TextCipherTool') => () =>
  import('../tools/text/TextTools').then((m) => ({ default: m[name] }));
const loadUnit = () => import('../tools/utils/UnitConverters').then((m) => ({ default: m.UnitConverter }));
const loadUtil = (name: 'QrGenerator' | 'TimestampTool') => () =>
  import('../tools/utils/UtilTools').then((m) => ({ default: m[name] }));
const loadUtilEx = (name: 'PercentCalc' | 'DateAgeCalc') => () =>
  import('../tools/utils/UtilExtras').then((m) => ({ default: m[name] }));
const loadUtilMore = () => import('../tools/utils/UtilMore').then((m) => ({ default: m.RandomizerTool }));
const loadSec = (name: 'HashGenerator' | 'TokenGenerator') => () =>
  import('../tools/security/SecurityTools').then((m) => ({ default: m[name] }));

const item = (
  id: string,
  name: string,
  description: string,
  category: CategoryId,
  icon: string,
  load: ToolDef['load'],
  extra: Partial<ToolDef> = {}
): ToolDef => ({ id, name, description, category, icon, load, ...extra });

// ── 1. Image format pair & preset routes ──────────────────────────────────────
const IMG_SRC = ['PNG', 'JPG', 'WebP', 'BMP', 'GIF', 'AVIF', 'SVG'] as const;
const IMG_DST: Array<[string, string]> = [
  ['PNG', 'image/png'],
  ['JPG', 'image/jpeg'],
  ['WebP', 'image/webp'],
  ['BMP', 'image/bmp'],
  ['ICO', 'image/x-icon']
];

const imagePairs: ToolDef[] = [];
for (const src of IMG_SRC) {
  for (const [dst, mime] of IMG_DST) {
    if (src === dst) continue;
    imagePairs.push(
      item(
        `${src.toLowerCase()}-to-${dst.toLowerCase()}`,
        `${src} to ${dst}`,
        `Convert ${src} files into ${dst} locally in your browser`,
        'images',
        'ArrowRightLeft',
        loadImg,
        { accepts: [src === 'SVG' ? 'svg' : 'image'], params: { to: mime } }
      )
    );
  }
}

const imagePresets: ToolDef[] = [
  ...[
    ['crop-1-1', 'Crop Image 1:1 (Square)', 'Center-crop any photo to a 1:1 square aspect ratio'],
    ['crop-16-9', 'Crop Image 16:9', 'Crop photos to 16:9 widescreen format'],
    ['crop-9-16', 'Crop Image 9:16 (Vertical)', 'Crop photos for Reels, Shorts & Stories'],
    ['crop-4-5', 'Crop Image 4:5 (Instagram)', 'Crop photos to 4:5 portrait feed ratio'],
    ['crop-4-3', 'Crop Image 4:3', 'Crop photos to classic 4:3 frame'],
    ['img-sepia', 'Sepia Photo Filter', 'Apply warm vintage sepia tone to photos'],
    ['img-invert', 'Invert Image Colors', 'Create negative inverted color versions of images'],
    ['img-brightness', 'Adjust Image Brightness', 'Brighten or darken photos locally via Canvas'],
    ['img-contrast', 'Adjust Image Contrast', 'Boost or soften image contrast locally'],
    ['img-saturate', 'Adjust Image Saturation', 'Increase or mute color vibrancy in photos'],
    ['img-flip-h', 'Flip Image Horizontally', 'Mirror any photo left-to-right instantly'],
    ['img-flip-v', 'Flip Image Vertically', 'Flip any photo upside-down locally'],
    ['img-rot-90', 'Rotate Image 90°', 'Turn images 90 degrees clockwise locally'],
    ['img-rot-180', 'Rotate Image 180°', 'Rotate images 180 degrees locally'],
    ['img-padding', 'Add Image Border Padding', 'Add clean solid or transparent margins around images'],
    ['img-tile-wm', 'Tiled Watermark Maker', 'Cover images with a repeating diagonal watermark'],
    ['img-resize-1080', 'Resize Image to 1080px', 'Scale images to 1080px width with locked ratio'],
    ['img-resize-1920', 'Resize Image to Full HD', 'Scale images cleanly to 1920px Full HD'],
    ['img-resize-og', 'Resize Image for OG (1200×630)', 'Prepare social share preview graphics locally']
  ].map(([id, name, desc]) =>
    item(id, name, desc, 'images', 'Sliders', loadImg, { accepts: ['image'], params: { mode: id.includes('filter') || id.includes('sepia') || id.includes('invert') || id.includes('bright') || id.includes('contrast') || id.includes('sat') ? 'filters' : 'convert' } })
  ),
  item('passport-eu-35x45', 'EU / UK 35×45 mm Passport Photo', 'Crop & tile 35×45 mm visa photos onto a 4×6 sheet', 'images', 'LayoutGrid', loadImgPassport, { accepts: ['image'] }),
  item('passport-india-35', 'India Visa 35×35 mm Photo', 'Crop & tile 35×35 mm visa photos onto a 4×6 sheet', 'images', 'LayoutGrid', loadImgPassport, { accepts: ['image'] }),
  item('wa-sticker-pack', 'WhatsApp Sticker Pack Maker', 'Resize & convert transparent PNGs to 512×512 WebP ZIP', 'social', 'Smile', loadSticker, { accepts: ['image'] }),
  item('tg-sticker-pack', 'Telegram Sticker Pack Maker', 'Prepare 512×512 WebP stickers for Telegram bots', 'social', 'Smile', loadSticker, { accepts: ['image'] })
];

// ── 2. PDF presets ────────────────────────────────────────────────────────────
const pdfPresets: ToolDef[] = [
  ...[100, 200, 300, 500, 1024, 2048, 5120].map((kb) =>
    item(
      `pdf-compress-${kb}kb`,
      `Compress PDF to ${kb >= 1024 ? `${kb / 1024} MB` : `${kb} KB`}`,
      `Shrink PDF file size under ${kb >= 1024 ? `${kb / 1024} MB` : `${kb} KB`} locally`,
      'pdf',
      'Minimize2',
      loadPdfTarget,
      { accepts: ['pdf'] }
    )
  ),
  ...[
    ['jpg-to-pdf', 'JPG to PDF', 'Convert JPEG photos into a multi-page PDF'],
    ['png-to-pdf', 'PNG to PDF', 'Convert PNG images into a clean PDF document'],
    ['webp-to-pdf', 'WebP to PDF', 'Bundle WebP images into a printable PDF']
  ].map(([id, name, desc]) => item(id, name, desc, 'pdf', 'FilePlus2', loadPdfImg, { accepts: ['image'] })),
  ...[
    ['pdf-to-png', 'PDF to PNG', 'Render every PDF page as lossless PNG images', 'images'],
    ['pdf-to-jpg', 'PDF to JPG', 'Convert PDF pages into compact JPEG images', 'images'],
    ['pdf-extract-text', 'Extract Text from PDF', 'Pull plain text from PDF files locally', 'text']
  ].map(([id, name, desc, mode]) => item(id, name, desc, 'pdf', 'Images', loadPdfRender, { accepts: ['pdf'], params: { mode } })),
  ...[
    ['pdf-rot-90', 'Rotate PDF 90°', 'Rotate all PDF pages 90 degrees clockwise', 'rotate'],
    ['pdf-rot-180', 'Rotate PDF 180°', 'Flip all PDF pages upside down', 'rotate'],
    ['pdf-rot-270', 'Rotate PDF 270°', 'Rotate all PDF pages 90 degrees counter-clockwise', 'rotate'],
    ['pdf-view-meta', 'Inspect PDF Metadata', 'View PDF title, author, creator & producer fields', 'metadata'],
    ['pdf-remove-meta', 'Remove PDF Author & Metadata', 'Strip identifying fields from PDFs cleanly', 'scrub'],
    ['pdf-draft-wm', 'Add DRAFT Watermark to PDF', 'Stamp diagonal DRAFT text across PDF pages', 'watermark'],
    ['pdf-confidential-wm', 'Add CONFIDENTIAL Watermark', 'Stamp diagonal CONFIDENTIAL text on PDFs', 'watermark']
  ].map(([id, name, desc, mode]) => item(id, name, desc, 'pdf', 'FileCog', loadPdfManip, { accepts: ['pdf'], params: { mode } }))
];

// ── 3. Developer, Security & Data splits ──────────────────────────────────────
const devAndSecSplits: ToolDef[] = [
  ...[
    ['base64-encode', 'Base64 Encoder', 'Encode UTF-8 text into Base64 strings', 'base64'],
    ['base64-decode', 'Base64 Decoder', 'Decode Base64 strings back to readable text', 'base64'],
    ['url-encoder', 'URL Encoder', 'Percent-encode URLs & query parameters safely', 'url'],
    ['url-decoder', 'URL Decoder', 'Decode percent-encoded URLs back to text', 'url'],
    ['html-encode', 'HTML Entity Encoder', 'Escape <, >, &, and quotes to HTML entities', 'html'],
    ['html-decode', 'HTML Entity Decoder', 'Unescape HTML entities back to characters', 'html'],
    ['hex-to-text', 'Hex to Text Decoder', 'Convert hexadecimal byte strings to UTF-8 text', 'hex'],
    ['text-to-hex', 'Text to Hex Encoder', 'Convert UTF-8 text into hex bytes', 'hex'],
    ['binary-to-text', 'Binary to Text Decoder', 'Decode 8-bit binary strings into text', 'binary'],
    ['text-to-binary', 'Text to Binary Encoder', 'Convert plain text into 8-bit binary', 'binary']
  ].map(([id, name, desc, kind]) => item(id, name, desc, 'dev', 'Binary', loadDevEnc, { params: { kind } })),
  ...[
    ['json-validator', 'JSON Syntax Validator', 'Check JSON for syntax errors & line issues', 'json-format'],
    ['xml-validator', 'XML Syntax Validator', 'Validate and indent XML documents locally', 'xml-format'],
    ['yaml-validator', 'YAML Syntax Validator', 'Validate YAML indentation and structure', 'yaml-format'],
    ['sql-beautifier', 'SQL Query Beautifier', 'Format messy SQL queries cleanly', 'sql-format'],
    ['js-beautifier', 'JavaScript Formatter', 'Clean up & format JS/JSON snippets', 'json-format']
  ].map(([id, name, desc, mode]) => item(id, name, desc, 'dev', 'Code2', loadDevFmt, { params: { mode } })),
  ...[
    ['curl-to-fetch', 'cURL to JavaScript Fetch', 'Convert cURL commands to browser fetch() calls', loadDevEx('CurlConverter')],
    ['curl-to-axios', 'cURL to Axios', 'Convert cURL requests to Axios config objects', loadDevEx('CurlConverter')],
    ['curl-to-python', 'cURL to Python Requests', 'Convert cURL commands to Python requests code', loadDevEx('CurlConverter')],
    ['uuid-v4-gen', 'UUID v4 Bulk Generator', 'Generate batches of random UUID v4 strings', loadDevEx('IdGenerator')],
    ['ulid-gen', 'ULID Sortable ID Generator', 'Generate lexicographically sortable ULIDs', loadDevEx('IdGenerator')],
    ['nanoid-gen', 'NanoID Generator', 'Generate compact URL-safe 21-char NanoIDs', loadDevEx('IdGenerator')],
    ['claude-md-gen', 'CLAUDE.md Rules Generator', 'Create project context files for Claude Code', loadAiDev],
    ['gemini-md-gen', 'GEMINI.md Rules Generator', 'Create project context files for Gemini CLI', loadAiDev],
    ['cursorrules-gen', 'Cursor Rules (.cursorrules) Gen', 'Generate .cursorrules files for Cursor IDE', loadAiDev],
    ['gitignore-node', 'Node.js .gitignore Generator', 'Generate clean .gitignore for Node & Vite apps', loadDevMore('GitignoreLicenseTool')],
    ['gitignore-python', 'Python .gitignore Generator', 'Generate .gitignore for venv, pycache & pytest', loadDevMore('GitignoreLicenseTool')],
    ['mit-license-gen', 'MIT License Generator', 'Generate an MIT open-source LICENSE file', loadDevMore('GitignoreLicenseTool')],
    ['apache-license-gen', 'Apache 2.0 License Gen', 'Generate an Apache 2.0 LICENSE header', loadDevMore('GitignoreLicenseTool')]
  ].map(([id, name, desc, loader]) => item(id as string, name as string, desc as string, 'dev', 'Terminal', loader as ToolDef['load'])),
  ...[
    ['md5-hash', 'MD5 Checksum Generator', 'Compute 128-bit MD5 hashes locally', loadSec('HashGenerator')],
    ['sha1-hash', 'SHA-1 Hash Generator', 'Compute SHA-1 digests via Web Crypto API', loadSec('HashGenerator')],
    ['sha256-hash', 'SHA-256 Hash Generator', 'Compute SHA-256 cryptographic hashes locally', loadSec('HashGenerator')],
    ['sha512-hash', 'SHA-512 Hash Generator', 'Compute 512-bit SHA hashes locally', loadSec('HashGenerator')],
    ['hmac-sha256', 'HMAC-SHA256 Signer', 'Sign messages with a secret key using HMAC-SHA256', loadSec('HashGenerator')],
    ['hex-key-gen', 'Hex Secret Key Generator', 'Generate 256-bit hex API keys locally', loadSec('TokenGenerator')],
    ['base64url-token', 'Base64URL Token Generator', 'Generate URL-safe secret tokens locally', loadSec('TokenGenerator')]
  ].map(([id, name, desc, loader]) => item(id as string, name as string, desc as string, 'security', 'Hash', loader as ToolDef['load'])),
  ...[
    ['bin-to-dec', 'Binary to Decimal', 'Convert base-2 binary numbers to base-10 decimal', loadData('NumberBaseConverter')],
    ['dec-to-bin', 'Decimal to Binary', 'Convert base-10 integers to base-2 binary', loadData('NumberBaseConverter')],
    ['hex-to-dec', 'Hexadecimal to Decimal', 'Convert base-16 hex values to decimal', loadData('NumberBaseConverter')],
    ['dec-to-hex', 'Decimal to Hexadecimal', 'Convert decimal numbers to base-16 hex', loadData('NumberBaseConverter')],
    ['octal-to-dec', 'Octal to Decimal', 'Convert base-8 octal numbers to decimal', loadData('NumberBaseConverter')],
    ['csv-viewer', 'CSV Table Viewer', 'Inspect CSV files in a clean formatted table', loadData('DataWorkbench')],
    ['json-to-md-table', 'JSON to Markdown Table', 'Convert JSON record arrays to Markdown tables', loadData('DataWorkbench')]
  ].map(([id, name, desc, loader]) => item(id as string, name as string, desc as string, 'data', 'Table2', loader as ToolDef['load'], { params: { mode: id === 'json-to-md-table' ? 'json-to-md' : 'csv-to-json' } }))
];

// ── 4. Text & Case splits ─────────────────────────────────────────────────────
const textSplits: ToolDef[] = [
  ...[
    ['case-upper', 'UPPERCASE Converter', 'Convert all text to uppercase letters'],
    ['case-lower', 'lowercase Converter', 'Convert all text to lowercase letters'],
    ['case-title', 'Title Case Converter', 'Capitalize the first letter of each word'],
    ['case-camel', 'camelCase Converter', 'Convert phrases into camelCase identifiers'],
    ['case-pascal', 'PascalCase Converter', 'Convert phrases into PascalCase class names'],
    ['case-snake', 'snake_case Converter', 'Convert phrases into snake_case names'],
    ['case-kebab', 'kebab-case Converter', 'Convert phrases into hyphenated kebab-case'],
    ['case-constant', 'CONSTANT_CASE Converter', 'Convert phrases into UPPER_SNAKE_CASE']
  ].map(([id, name, desc]) => item(id, name, desc, 'text', 'CaseSensitive', loadText('CaseConverter'))),
  ...[
    ['remove-blank-lines', 'Remove Blank Lines', 'Strip empty & whitespace-only lines from text', loadText('LineCleaner')],
    ['trim-lines', 'Trim Line Whitespace', 'Remove leading and trailing spaces on each line', loadText('LineCleaner')],
    ['reverse-lines', 'Reverse Line Order', 'Flip the order of lines from bottom to top', loadText('LineCleaner')],
    ['shuffle-lines', 'Shuffle Lines Randomly', 'Randomize line order in lists locally', loadText('LineCleaner')],
    ['number-lines', 'Add Line Numbers', 'Prefix every line with sequential numbers', loadText('LineCleaner')],
    ['regex-find-replace', 'Regex Find & Replace', 'Bulk search & replace text with regex patterns', loadText('LineCleaner')],
    ['extract-urls', 'Extract URLs from Text', 'Pull all http/https links out of messy text', loadText('LineCleaner')],
    ['char-counter', 'Character Counter', 'Count characters with and without spaces', loadText('TextCounter')],
    ['reading-time', 'Reading Time Calculator', 'Estimate read & speaking time for articles', loadText('TextCounter')],
    ['readability-score', 'Flesch Readability Checker', 'Check Flesch Reading Ease score locally', loadText('TextCounter')],
    ['morse-decoder', 'Morse Code Decoder', 'Translate Morse code dots and dashes', loadText('TextCipherTool')]
  ].map(([id, name, desc, loader]) => item(id as string, name as string, desc as string, 'text', 'AlignLeft', loader as ToolDef['load'], { params: id === 'morse-decoder' ? { mode: 'morse' } : undefined }))
];

// ── 5. Design & CSS splits ────────────────────────────────────────────────────
const designSplits: ToolDef[] = [
  ...[
    ['hex-to-rgb', 'HEX to RGB Converter', 'Convert #HEX color codes to RGB values'],
    ['rgb-to-hex', 'RGB to HEX Converter', 'Convert RGB values to #HEX color codes'],
    ['hex-to-hsl', 'HEX to HSL Converter', 'Convert #HEX colors to Hue/Saturation/Lightness'],
    ['hex-to-oklch', 'HEX to OKLCH Converter', 'Convert #HEX colors to modern CSS OKLCH'],
    ['hex-to-cmyk', 'HEX to CMYK Converter', 'Convert screen #HEX colors to print CMYK'],
    ['color-harmonies', 'Color Harmony Generator', 'Generate complementary, triadic & analogous palettes']
  ].map(([id, name, desc]) => item(id, name, desc, 'design', 'Palette', loadDesign('ColorConverter'))),
  ...[
    ['linear-gradient', 'Linear Gradient Generator', 'Build multi-stop CSS linear gradients', 'gradient'],
    ['radial-gradient', 'Radial Gradient Generator', 'Build CSS radial-gradient backgrounds', 'gradient'],
    ['conic-gradient', 'Conic Gradient Generator', 'Build CSS conic-gradient color wheels', 'gradient'],
    ['css-flexbox', 'CSS Flexbox Builder', 'Visual justify-content & align-items builder', 'flex'],
    ['css-grid-builder', 'CSS Grid Generator', 'Visual CSS grid columns & gap generator', 'grid']
  ].map(([id, name, desc, mode]) =>
    item(id, name, desc, 'design', 'LayoutGrid', mode === 'flex' || mode === 'grid' ? loadDesignEx('FlexGridPlayground') : loadDesign('CssGenerator'), { params: { mode } })
  ),
  ...[
    ['css-dots-pattern', 'CSS Dots Pattern', 'Generate pure-CSS polka dot backgrounds', loadDesignMore],
    ['css-grid-pattern', 'CSS Blueprint Grid Pattern', 'Generate pure-CSS grid backgrounds', loadDesignMore],
    ['css-stripes-pattern', 'CSS Diagonal Stripes', 'Generate pure-CSS diagonal stripe backgrounds', loadDesignMore],
    ['wcag-aa-check', 'WCAG AA Contrast Check', 'Verify 4.5:1 / 3:1 accessible text contrast', loadDesign('ContrastChecker')],
    ['wcag-aaa-check', 'WCAG AAA Contrast Check', 'Verify strict 7:1 accessible text contrast', loadDesign('ContrastChecker')],
    ['protanopia-sim', 'Protanopia Color Simulator', 'Preview palettes under red-blind vision', loadDesignEx('ColorBlindnessSim')],
    ['deuteranopia-sim', 'Deuteranopia Color Simulator', 'Preview palettes under green-blind vision', loadDesignEx('ColorBlindnessSim')],
    ['tritanopia-sim', 'Tritanopia Color Simulator', 'Preview palettes under blue-blind vision', loadDesignEx('ColorBlindnessSim')]
  ].map(([id, name, desc, loader]) => item(id as string, name as string, desc as string, 'design', 'Eye', loader as ToolDef['load']))
];

// ── 6. Unit & Utility splits ──────────────────────────────────────────────────
const UNIT_PAIRS: Array<[string, string, string, string]> = [
  ['cm-to-inches', 'CM to Inches Converter', 'Convert centimeters to inches & feet', 'length'],
  ['inches-to-cm', 'Inches to CM Converter', 'Convert inches to centimeters & millimeters', 'length'],
  ['km-to-miles', 'KM to Miles Converter', 'Convert kilometers to miles & meters', 'length'],
  ['miles-to-km', 'Miles to KM Converter', 'Convert miles to kilometers & feet', 'length'],
  ['feet-to-meters', 'Feet to Meters Converter', 'Convert feet & inches to meters', 'length'],
  ['yards-to-meters', 'Yards to Meters Converter', 'Convert yards to meters & feet', 'length'],
  ['grams-to-ounces', 'Grams to Ounces Converter', 'Convert grams to ounces & kilograms', 'weight'],
  ['ounces-to-grams', 'Ounces to Grams Converter', 'Convert ounces to grams & pounds', 'weight'],
  ['lbs-to-kg', 'Pounds to KG Converter', 'Convert pounds (lb) to kilograms (kg)', 'weight'],
  ['f-to-c', 'Fahrenheit to Celsius', 'Convert °F temperatures to °C and Kelvin', 'temperature'],
  ['c-to-k', 'Celsius to Kelvin', 'Convert °C temperatures to Kelvin', 'temperature'],
  ['acres-to-ha', 'Acres to Hectares', 'Convert land area from acres to hectares', 'area'],
  ['sqft-to-sqm', 'Sq Feet to Sq Meters', 'Convert ft² floor area to m²', 'area'],
  ['liters-to-gal', 'Liters to Gallons', 'Convert liters to US gallons & quarts', 'volume'],
  ['gal-to-liters', 'Gallons to Liters', 'Convert US gallons to liters & milliliters', 'volume'],
  ['ml-to-cups', 'mL to Cups Converter', 'Convert milliliters to US cooking cups', 'volume'],
  ['kmh-to-mph', 'KM/H to MPH Converter', 'Convert kilometers per hour to miles per hour', 'speed'],
  ['mph-to-kmh', 'MPH to KM/H Converter', 'Convert miles per hour to km/h & m/s', 'speed'],
  ['knots-to-kmh', 'Knots to KM/H Converter', 'Convert nautical knots to km/h & mph', 'speed'],
  ['mb-to-gb', 'MB to GB Converter', 'Convert megabytes to gigabytes & kilobytes', 'data'],
  ['gb-to-tb', 'GB to TB Converter', 'Convert gigabytes to terabytes & megabytes', 'data'],
  ['bits-to-bytes', 'Bits to Bytes Converter', 'Convert bits to bytes, KB, MB & GB', 'data'],
  ['hours-to-mins', 'Hours to Minutes', 'Convert hours to minutes & seconds', 'time'],
  ['days-to-hours', 'Days to Hours', 'Convert days to hours, minutes & weeks', 'time'],
  ['psi-to-bar', 'PSI to Bar Converter', 'Convert PSI pressure to bar & kPa', 'pressure'],
  ['bar-to-psi', 'Bar to PSI Converter', 'Convert bar pressure to PSI & atm', 'pressure'],
  ['cal-to-joules', 'Calories to Joules', 'Convert calories & kcal to Joules', 'energy'],
  ['kwh-to-joules', 'kWh to Joules Converter', 'Convert kilowatt-hours to Joules & BTU', 'energy'],
  ['kw-to-hp', 'kW to Horsepower', 'Convert kilowatts to mechanical horsepower', 'power'],
  ['hp-to-watts', 'Horsepower to Watts', 'Convert horsepower to Watts & kilowatts', 'power']
];

const unitPairTools: ToolDef[] = UNIT_PAIRS.map(([id, name, desc, group]) =>
  item(id, name, desc, 'utils', 'Ruler', loadUnit, { params: { group } })
);

const utilSplits: ToolDef[] = [
  ...unitPairTools,
  item('discount-calc', 'Discount & Sale Calculator', 'Calculate final price after percentage discounts', 'utils', 'Percent', loadUtilEx('PercentCalc')),
  item('tip-split-calc', 'Tip & Bill Split Calculator', 'Calculate tip % and split restaurant bills', 'utils', 'Percent', loadUtilEx('PercentCalc')),
  item('age-calc', 'Exact Age Calculator', 'Calculate exact age in years, months & days', 'utils', 'Clock', loadUtilEx('DateAgeCalc')),
  item('unix-to-date', 'Unix Epoch to Date', 'Convert Unix timestamps (s/ms) to UTC & local time', 'utils', 'Clock', loadUtil('TimestampTool')),
  item('world-clock', 'Live World Clock', 'View live time across UTC, NY, LA, London, India & Tokyo', 'utils', 'Globe', loadUtil('TimestampTool')),
  item('wifi-qr-gen', 'WiFi QR Code Generator', 'Create scannable WiFi login QR codes locally', 'utils', 'QrCode', loadUtil('QrGenerator')),
  item('coin-flipper', 'Coin Flipper (Heads/Tails)', 'Flip a random fair coin right in your browser', 'utils', 'Shuffle', loadUtilMore),
  item('dice-roller', 'D6 Dice Roller', 'Roll a 6-sided die locally', 'utils', 'Shuffle', loadUtilMore)
];

export const PERMUTATION_TOOLS: ToolDef[] = [
  ...imagePairs,
  ...imagePresets,
  ...pdfPresets,
  ...devAndSecSplits,
  ...textSplits,
  ...designSplits,
  ...utilSplits
];
