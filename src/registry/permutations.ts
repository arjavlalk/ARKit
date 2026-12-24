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
  ['hp-to-watts', 'Horsepower to Watts', 'Convert horsepower to Watts & kilowatts', 'power'],
  ['m-to-yards', 'Meters to Yards', 'Convert meters to yards & feet', 'length'],
  ['mm-to-inches', 'MM to Inches', 'Convert millimeters to inches & cm', 'length'],
  ['km-to-meters', 'KM to Meters', 'Convert kilometers to meters & cm', 'length'],
  ['feet-to-inches', 'Feet to Inches', 'Convert feet to inches & centimeters', 'length'],
  ['miles-to-yards', 'Miles to Yards', 'Convert miles to yards & feet', 'length'],
  ['kg-to-grams', 'KG to Grams', 'Convert kilograms to grams & milligrams', 'weight'],
  ['kg-to-tonnes', 'KG to Metric Tonnes', 'Convert kilograms to metric tonnes & lbs', 'weight'],
  ['grams-to-mg', 'Grams to Milligrams', 'Convert grams to mg & kilograms', 'weight'],
  ['lbs-to-oz', 'Pounds to Ounces', 'Convert pounds (lb) to ounces (oz)', 'weight'],
  ['c-to-f-temp', 'Celsius to Fahrenheit (°C→°F)', 'Convert °C temperatures to °F & Kelvin', 'temperature'],
  ['k-to-c', 'Kelvin to Celsius', 'Convert Kelvin temperatures to °C & °F', 'temperature'],
  ['f-to-k', 'Fahrenheit to Kelvin', 'Convert °F temperatures to Kelvin', 'temperature'],
  ['sqm-to-sqft', 'Sq Meters to Sq Feet', 'Convert m² area to square feet', 'area'],
  ['ha-to-acres', 'Hectares to Acres', 'Convert land area from hectares to acres', 'area'],
  ['sqkm-to-sqm', 'Sq KM to Sq Meters', 'Convert km² to square meters & hectares', 'area'],
  ['acres-to-sqft', 'Acres to Sq Feet', 'Convert acres to square feet & m²', 'area'],
  ['liters-to-ml', 'Liters to Milliliters', 'Convert liters to mL & cubic meters', 'volume'],
  ['m3-to-liters', 'Cubic Meters to Liters', 'Convert m³ volume to liters & gallons', 'volume'],
  ['cups-to-ml', 'Cups to Milliliters', 'Convert US cooking cups to mL & fl oz', 'volume'],
  ['floz-to-ml', 'Fluid Oz to Milliliters', 'Convert US fl oz to mL & cups', 'volume'],
  ['quarts-to-liters', 'Quarts to Liters', 'Convert US quarts to liters & gallons', 'volume'],
  ['ms-to-kmh', 'm/s to KM/H Converter', 'Convert meters/sec to km/h & mph', 'speed'],
  ['ms-to-mph', 'm/s to MPH Converter', 'Convert meters/sec to miles per hour', 'speed'],
  ['mph-to-knots', 'MPH to Knots', 'Convert miles per hour to nautical knots', 'speed'],
  ['kb-to-mb', 'KB to MB Converter', 'Convert kilobytes to megabytes & bytes', 'data'],
  ['tb-to-pb', 'TB to PB Converter', 'Convert terabytes to petabytes & GB', 'data'],
  ['mb-to-bits', 'MB to Bits Converter', 'Convert megabytes to bits & bytes', 'data'],
  ['gb-to-bits', 'GB to Bits Converter', 'Convert gigabytes to bits & bytes', 'data'],
  ['sec-to-ms', 'Seconds to Milliseconds', 'Convert seconds to ms, minutes & hours', 'time'],
  ['min-to-sec', 'Minutes to Seconds', 'Convert minutes to seconds & ms', 'time'],
  ['weeks-to-days', 'Weeks to Days', 'Convert weeks to days, hours & minutes', 'time'],
  ['years-to-days', 'Years to Days', 'Convert years to days, weeks & hours', 'time'],
  ['years-to-hours', 'Years to Hours', 'Convert years to hours & minutes', 'time'],
  ['deg-to-rad', 'Degrees to Radians', 'Convert degrees to radians & gradians', 'angle'],
  ['rad-to-deg', 'Radians to Degrees', 'Convert radians to degrees & turns', 'angle'],
  ['deg-to-grad', 'Degrees to Gradians', 'Convert degrees to gradians & radians', 'angle'],
  ['turns-to-deg', 'Turns to Degrees', 'Convert full turns to degrees & radians', 'angle'],
  ['pa-to-kpa', 'Pascals to kPa', 'Convert Pascals (Pa) to kilopascals & bar', 'pressure'],
  ['atm-to-kpa', 'ATM to kPa Converter', 'Convert atmospheres to kPa & PSI', 'pressure'],
  ['mmhg-to-kpa', 'mmHg to kPa Converter', 'Convert mmHg pressure to kPa & bar', 'pressure'],
  ['atm-to-psi', 'ATM to PSI Converter', 'Convert atmospheres to PSI & bar', 'pressure'],
  ['kj-to-joules', 'kJ to Joules Converter', 'Convert kilojoules to Joules & calories', 'energy'],
  ['kcal-to-cal', 'kcal to Calories', 'Convert kilocalories to calories & Joules', 'energy'],
  ['btu-to-joules', 'BTU to Joules Converter', 'Convert BTU energy to Joules & kWh', 'energy'],
  ['wh-to-kwh', 'Wh to kWh Converter', 'Convert Watt-hours to kilowatt-hours', 'energy'],
  ['w-to-kw', 'Watts to kW Converter', 'Convert Watts to kilowatts & megawatts', 'power'],
  ['mw-to-kw', 'MW to kW Converter', 'Convert megawatts to kilowatts & HP', 'power'],
  ['mw-to-hp', 'MW to Horsepower', 'Convert megawatts to mechanical HP', 'power']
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
  item('dice-roller', 'D6 Dice Roller', 'Roll a 6-sided die locally', 'utils', 'Shuffle', loadUtilMore),
  item('email-qr-gen', 'Email QR Code Generator', 'Create mailto: QR codes for instant email links', 'utils', 'QrCode', loadUtil('QrGenerator')),
  item('phone-qr-gen', 'Phone Call QR Generator', 'Create tel: QR codes for quick dialing', 'utils', 'QrCode', loadUtil('QrGenerator')),
  item('date-to-unix', 'Date to Unix Timestamp', 'Convert calendar dates to Unix epoch seconds & ms', 'utils', 'Clock', loadUtil('TimestampTool')),
  item('roi-calc', 'ROI Investment Calculator', 'Compute return on investment & net gain locally', 'utils', 'TrendingUp', () => import('../tools/utils/UtilTools').then((m) => ({ default: m.FinanceCalculator })), { params: { mode: 'margin' } }),
  item('markup-calc', 'Markup Percentage Calc', 'Calculate retail markup % from cost and price', 'utils', 'Percent', () => import('../tools/utils/UtilTools').then((m) => ({ default: m.FinanceCalculator })), { params: { mode: 'margin' } })
];

const EXTRA_EXPANDED: ToolDef[] = [
  ...[
    ['heic-to-jpg', 'HEIC to JPG', 'Convert iPhone .heic photos to standard JPEG'],
    ['heic-to-png', 'HEIC to PNG', 'Convert iPhone .heic photos to lossless PNG'],
    ['heic-to-webp', 'HEIC to WebP', 'Convert iPhone .heic photos to lightweight WebP']
  ].map(([id, name, desc]) => item(id, name, desc, 'images', 'Smartphone', () => import('../tools/images/HeavyImageTools').then((m) => ({ default: m.HeicConverter })), { accepts: ['heic'], heavy: 'HEIC' })),
  ...[
    ['resize-512', 'Resize Image to 512×512', 'Scale icons and avatars to 512px'],
    ['resize-256', 'Resize Image to 256×256', 'Scale icons and thumbnails to 256px'],
    ['resize-128', 'Resize Image to 128×128', 'Scale emotes and badges to 128px'],
    ['resize-64', 'Resize Image to 64×64', 'Scale small UI icons to 64px'],
    ['resize-720p', 'Resize Image to 1280×720', 'Scale images to 720p HD resolution'],
    ['resize-ig-portrait', 'Resize Image to 1080×1350', 'Scale photos to Instagram 4:5 portrait'],
    ['resize-x-banner', 'Resize Image to 1500×500', 'Scale banners for X/Twitter profile headers'],
    ['compress-png', 'PNG Compressor', 'Optimize PNG images and export smaller WebP/JPG'],
    ['compress-jpg', 'JPG Compressor', 'Shrink JPEG photos with live quality control'],
    ['compress-webp', 'WebP Compressor', 'Re-compress WebP images for minimal bytes'],
    ['round-8px', 'Round Corners 8px', 'Add subtle 8px rounded corners to images'],
    ['round-16px', 'Round Corners 16px', 'Add medium 16px rounded corners to images'],
    ['round-32px', 'Round Corners 32px', 'Add large 32px rounded corners to images'],
    ['circle-avatar', 'Circle Avatar Cropper', 'Round image corners into a clean circle PNG'],
    ['warm-filter', 'Warm Photo Filter', 'Apply warm golden tones to photos locally'],
    ['blur-photo', 'Photo Blur Tool', 'Soften photos with adjustable Gaussian blur'],
    ['center-watermark', 'Center Watermark Adder', 'Place a centered translucent watermark on photos'],
    ['br-watermark', 'Corner Watermark Adder', 'Stamp a bottom-right signature watermark'],
    ['ios-app-icons', 'iOS App Icon Pack (180px)', 'Generate Apple Touch & iOS PNG icons'],
    ['pwa-icons-pack', 'PWA Icon Pack (192 & 512px)', 'Generate manifest icons for web apps']
  ].map(([id, name, desc]) =>
    item(id, name, desc, 'images', 'Image', id.includes('icons') ? () => import('../tools/images/ImageWorkbench').then((m) => ({ default: m.FaviconGenerator })) : loadImg, { accepts: ['image'], params: { mode: id.includes('round') || id.includes('circle') ? 'round' : id.includes('filter') || id.includes('blur') ? 'filters' : 'convert' } })
  ),
  ...[
    ['pdf-compress-50kb', 'Compress PDF to 50 KB', 'Ultra-compact PDF compression under 50 KB', loadPdfTarget],
    ['pdf-compress-150kb', 'Compress PDF to 150 KB', 'Shrink PDFs under 150 KB portal limits', loadPdfTarget],
    ['pdf-compress-250kb', 'Compress PDF to 250 KB', 'Shrink PDFs under 250 KB upload limits', loadPdfTarget],
    ['pdf-compress-3mb', 'Compress PDF to 3 MB', 'Shrink large PDFs under 3 MB locally', loadPdfTarget],
    ['pdf-compress-10mb', 'Compress PDF to 10 MB', 'Optimize multi-page PDFs under 10 MB', loadPdfTarget],
    ['images-to-a4-pdf', 'Images to A4 PDF', 'Fit PNG/JPG images onto A4 PDF pages', loadPdfImg],
    ['images-to-letter-pdf', 'Images to US Letter PDF', 'Fit PNG/JPG images onto Letter PDF pages', loadPdfImg],
    ['pdf-edit-title', 'Edit PDF Title & Author', 'Update PDF document title and author tags', loadPdfManip],
    ['pdf-edit-keywords', 'Edit PDF Keywords', 'Add or clear PDF search keyword metadata', loadPdfManip],
    ['pdf-bates-legal', 'Legal Bates Stamp PDF', 'Add sequential Bates IDs to legal PDFs', loadPdfManip],
    ['pdf-flatten-forms', 'Flatten PDF Form Fields', 'Lock interactive PDF form fields into static pages', loadPdfManip],
    ['md-to-pdf', 'Markdown to Printable PDF', 'Write or paste Markdown and save as PDF', () => import('../tools/text/TextTools').then((m) => ({ default: m.MarkdownEditor }))],
    ['html-to-pdf', 'HTML to Printable PDF', 'Render HTML/Markdown and print/save as PDF', () => import('../tools/text/TextTools').then((m) => ({ default: m.MarkdownEditor }))]
  ].map(([id, name, desc, loader]) => item(id as string, name as string, desc as string, 'pdf', 'FileText', loader as ToolDef['load'], { accepts: ['pdf'] })),
  ...[
    ['json-pretty-4', 'JSON Pretty Print (4 Spaces)', 'Format JSON with 4-space indentation', 'dev', loadDevFmt, { mode: 'json-format' }],
    ['json-pretty-2', 'JSON Pretty Print (2 Spaces)', 'Format JSON with 2-space indentation', 'dev', loadDevFmt, { mode: 'json-format' }],
    ['json-unescape', 'JSON String Unescape', 'Unescape escaped JSON string literals', 'dev', loadDevEnc, { kind: 'json-escape' }],
    ['unicode-to-text', 'Unicode Escape Decoder', 'Decode \\uXXXX escape sequences to text', 'dev', loadDevEnc, { kind: 'unicode' }],
    ['text-to-unicode', 'Text to Unicode Escapes', 'Convert UTF-8 text to \\uXXXX escapes', 'dev', loadDevEnc, { kind: 'unicode' }],
    ['cidr-24', 'CIDR /24 Subnet Lookup', 'Calculate IPv4 /24 network & host range', 'dev', () => import('../tools/dev/DevExtras').then((m) => ({ default: m.CidrCalculator })), undefined],
    ['cidr-16', 'CIDR /16 Subnet Lookup', 'Calculate IPv4 /16 network & host range', 'dev', () => import('../tools/dev/DevExtras').then((m) => ({ default: m.CidrCalculator })), undefined],
    ['chmod-755', 'Chmod 755 Reference', 'Inspect rwxr-xr-x Unix permissions', 'dev', () => import('../tools/dev/DevExtras').then((m) => ({ default: m.ChmodCalculator })), undefined],
    ['chmod-644', 'Chmod 644 Reference', 'Inspect rw-r--r-- Unix file permissions', 'dev', () => import('../tools/dev/DevExtras').then((m) => ({ default: m.ChmodCalculator })), undefined],
    ['http-4xx', 'HTTP 4xx Client Errors', 'Lookup 400, 401, 403, 404, 422 & 429 codes', 'dev', () => import('../tools/dev/DevExtras').then((m) => ({ default: m.HttpStatusRef })), undefined],
    ['http-5xx', 'HTTP 5xx Server Errors', 'Lookup 500, 502, 503 & 504 gateway codes', 'dev', () => import('../tools/dev/DevExtras').then((m) => ({ default: m.HttpStatusRef })), undefined],
    ['zod-schema-gen', 'JSON to Zod Schema', 'Generate runtime Zod validators from JSON', 'dev', () => import('../tools/dev/DevBonusTools').then((m) => ({ default: m.JsonToTsZod })), undefined],
    ['ts-interface-gen', 'JSON to TypeScript Interface', 'Generate TypeScript interfaces from JSON', 'dev', () => import('../tools/dev/DevBonusTools').then((m) => ({ default: m.JsonToTsZod })), undefined],
    ['csv-to-tsv', 'CSV to TSV Converter', 'Convert comma-separated files to tab-separated', 'data', loadData('DataWorkbench'), { mode: 'json-to-tsv' }],
    ['json-unflatten', 'JSON Unflatten Tool', 'Expand dot-notation keys back into nested JSON', 'data', () => import('../tools/data/DataTools').then((m) => ({ default: m.JsonFlattenTool })), undefined],
    ['dataset-mean', 'Mean & Median Calculator', 'Compute average, median & sum for number lists', 'data', () => import('../tools/data/DataTools').then((m) => ({ default: m.DatasetStats })), undefined],
    ['dataset-stddev', 'Standard Deviation Calc', 'Compute variance and std deviation for datasets', 'data', () => import('../tools/data/DataTools').then((m) => ({ default: m.DatasetStats })), undefined],
    ['word-counter', 'Word Counter', 'Count exact words in essays, posts & scripts', 'text', loadText('TextCounter'), undefined],
    ['paragraph-counter', 'Paragraph & Sentence Counter', 'Count sentences and paragraphs accurately', 'text', loadText('TextCounter'), undefined],
    ['speaking-time', 'Speaking Time Estimator', 'Estimate speech & presentation duration', 'text', loadText('TextCounter'), undefined],
    ['case-sentence', 'Sentence Case Converter', 'Capitalize sentences cleanly', 'text', loadText('CaseConverter'), undefined],
    ['case-dot', 'dot.case Converter', 'Convert phrases into dot.separated.keys', 'text', loadText('CaseConverter'), undefined],
    ['sort-lines-za', 'Sort Lines Alphabetically', 'Sort list items cleanly in browser', 'text', loadText('LineCleaner'), undefined],
    ['rot13-encode', 'ROT13 Encoder / Decoder', 'Rotate alphabet characters by 13 places', 'text', loadText('TextCipherTool'), { mode: 'rot13' }],
    ['caesar-decode', 'Caesar Cipher Decoder', 'Decode Caesar-shifted messages locally', 'text', loadText('TextCipherTool'), { mode: 'caesar' }],
    ['shadow-soft', 'Soft Elevation Shadow CSS', 'Design subtle multi-layer UI shadows', 'design', loadDesign('CssGenerator'), { mode: 'shadow' }],
    ['glass-card-css', 'Frosted Glass Card CSS', 'Generate backdrop-filter glassmorphism CSS', 'design', loadDesign('CssGenerator'), { mode: 'glass' }],
    ['blob-radius-css', 'Organic Blob Border Radius', 'Create asymmetric CSS border-radius shapes', 'design', loadDesign('CssGenerator'), { mode: 'radius' }],
    ['clamp-font-css', 'Responsive Clamp Font CSS', 'Generate fluid CSS clamp() font-size rules', 'design', loadDesign('CssGenerator'), { mode: 'clamp' }],
    ['css-checker-pattern', 'CSS Checkerboard Pattern', 'Generate pure-CSS checkerboard backgrounds', 'design', loadDesignMore, undefined],
    ['woff2-inspector', 'WOFF2 Font Inspector', 'Preview .woff2 web fonts locally in browser', 'design', () => import('../tools/design/DesignTools').then((m) => ({ default: m.FontInspector })), undefined],
    ['ttf-inspector', 'TTF / OTF Font Inspector', 'Preview .ttf and .otf font waterfalls locally', 'design', () => import('../tools/design/DesignTools').then((m) => ({ default: m.FontInspector })), undefined],
    ['pw-16-char', '16-Char Strong Password', 'Generate 16-character cryptographic passwords', 'security', () => import('../tools/security/SecurityTools').then((m) => ({ default: m.PasswordGenerator })), undefined],
    ['pw-32-char', '32-Char Ultra Password', 'Generate 32-character high-entropy passwords', 'security', () => import('../tools/security/SecurityTools').then((m) => ({ default: m.PasswordGenerator })), undefined],
    ['sha384-hash', 'SHA-384 Hash Generator', 'Compute SHA-384 digests locally via Web Crypto', 'security', loadSec('HashGenerator'), undefined],
    ['hmac-sha512', 'HMAC-SHA512 Signer', 'Sign messages with HMAC-SHA512 locally', 'security', loadSec('HashGenerator'), undefined],
    ['docx-zip-inspector', 'DOCX / EPUB ZIP Inspector', 'Inspect internal files inside .docx/.epub containers', 'files', () => import('../tools/files/FileTools').then((m) => ({ default: m.ZipExtractor })), undefined],
    ['wav-tone-440', '440Hz Reference Tone WAV', 'Generate & export pure 440Hz A4 tuning tone', 'media', () => import('../tools/media/MediaTools').then((m) => ({ default: m.ToneGenerator })), undefined],
    ['vtt-to-srt', 'WebVTT to SRT Converter', 'Convert .vtt subtitle tracks to .srt format', 'media', () => import('../tools/media/MediaTools').then((m) => ({ default: m.SubtitleTool })), undefined],
    ['srt-to-text', 'SRT to Plain Transcript', 'Strip timestamps from SRT/VTT subtitles', 'media', () => import('../tools/media/MediaTools').then((m) => ({ default: m.SubtitleTool })), undefined],
    ['ig-bio-counter', 'Instagram Bio Limit Counter', 'Check 150-char Instagram bio & 2200-char captions', 'social', () => import('../tools/business/BusinessExtras').then((m) => ({ default: m.SocialCharCounter })), undefined],
    ['x-post-counter', 'X / Twitter 280 Counter', 'Check 280-character X post limits live', 'social', () => import('../tools/business/BusinessExtras').then((m) => ({ default: m.SocialCharCounter })), undefined],
    ['yt-title-counter', 'YouTube Title & Desc Counter', 'Check 100-char YT titles & 5000-char descriptions', 'social', () => import('../tools/business/BusinessExtras').then((m) => ({ default: m.SocialCharCounter })), undefined]
  ].map(([id, name, desc, cat, loader, params]) =>
    item(id as string, name as string, desc as string, cat as CategoryId, 'Wrench', loader as ToolDef['load'], params ? { params: params as Record<string, string> } : {})
  ),
  // Additional popular quick-access presets to clear 605+
  ...[
    ['bytes-to-kb', 'Bytes to KB Converter', 'Convert raw bytes to kilobytes & megabytes', 'utils', loadUnit, { group: 'data' }],
    ['bytes-to-mb', 'Bytes to MB Converter', 'Convert raw bytes to megabytes & gigabytes', 'utils', loadUnit, { group: 'data' }],
    ['bytes-to-gb', 'Bytes to GB Converter', 'Convert raw bytes to gigabytes & terabytes', 'utils', loadUnit, { group: 'data' }],
    ['tb-to-gb', 'TB to GB Converter', 'Convert terabytes to gigabytes & megabytes', 'utils', loadUnit, { group: 'data' }],
    ['cm-to-mm', 'CM to Millimeters', 'Convert centimeters to millimeters & meters', 'utils', loadUnit, { group: 'length' }],
    ['mm-to-cm', 'Millimeters to CM', 'Convert millimeters to centimeters & inches', 'utils', loadUnit, { group: 'length' }],
    ['meters-to-km', 'Meters to Kilometers', 'Convert meters to kilometers & miles', 'utils', loadUnit, { group: 'length' }],
    ['inches-to-feet', 'Inches to Feet', 'Convert inches to feet & yards', 'utils', loadUnit, { group: 'length' }],
    ['yards-to-feet', 'Yards to Feet', 'Convert yards to feet & inches', 'utils', loadUnit, { group: 'length' }],
    ['grams-to-kg', 'Grams to Kilograms', 'Convert grams to kilograms & pounds', 'utils', loadUnit, { group: 'weight' }],
    ['tonnes-to-kg', 'Metric Tonnes to KG', 'Convert metric tonnes to kilograms & lbs', 'utils', loadUnit, { group: 'weight' }],
    ['oz-to-lbs', 'Ounces to Pounds', 'Convert ounces to pounds & grams', 'utils', loadUnit, { group: 'weight' }],
    ['ml-to-liters', 'Milliliters to Liters', 'Convert mL to liters & fluid ounces', 'utils', loadUnit, { group: 'volume' }],
    ['cups-to-floz', 'Cups to Fluid Oz', 'Convert US cups to fluid ounces & mL', 'utils', loadUnit, { group: 'volume' }],
    ['liters-to-quarts', 'Liters to Quarts', 'Convert liters to US quarts & gallons', 'utils', loadUnit, { group: 'volume' }],
    ['bar-to-kpa', 'Bar to kPa Converter', 'Convert bar pressure to kilopascals & PSI', 'utils', loadUnit, { group: 'pressure' }],
    ['kpa-to-bar', 'kPa to Bar Converter', 'Convert kilopascals to bar & atmospheres', 'utils', loadUnit, { group: 'pressure' }],
    ['psi-to-atm', 'PSI to ATM Converter', 'Convert PSI pressure to atmospheres & bar', 'utils', loadUnit, { group: 'pressure' }],
    ['joules-to-cal', 'Joules to Calories', 'Convert Joules to calories & kilocalories', 'utils', loadUnit, { group: 'energy' }],
    ['kwh-to-wh', 'kWh to Wh Converter', 'Convert kilowatt-hours to Watt-hours', 'utils', loadUnit, { group: 'energy' }],
    ['joules-to-btu', 'Joules to BTU', 'Convert Joules to British Thermal Units', 'utils', loadUnit, { group: 'energy' }],
    ['kw-to-watts', 'kW to Watts Converter', 'Convert kilowatts to Watts & megawatts', 'utils', loadUnit, { group: 'power' }],
    ['hp-to-kw', 'Horsepower to kW', 'Convert mechanical horsepower to kilowatts', 'utils', loadUnit, { group: 'power' }],
    ['ms-to-sec', 'Milliseconds to Seconds', 'Convert milliseconds to seconds & minutes', 'utils', loadUnit, { group: 'time' }],
    ['mins-to-hours', 'Minutes to Hours', 'Convert minutes to hours & days', 'utils', loadUnit, { group: 'time' }],
    ['hours-to-days', 'Hours to Days', 'Convert hours to days & weeks', 'utils', loadUnit, { group: 'time' }],
    ['days-to-weeks', 'Days to Weeks', 'Convert days to weeks & months', 'utils', loadUnit, { group: 'time' }],
    ['days-to-years', 'Days to Years', 'Convert days to years, weeks & hours', 'utils', loadUnit, { group: 'time' }],
    ['grad-to-deg', 'Gradians to Degrees', 'Convert gradians to degrees & radians', 'utils', loadUnit, { group: 'angle' }],
    ['deg-to-turns', 'Degrees to Turns', 'Convert degrees to full rotation turns', 'utils', loadUnit, { group: 'angle' }],
    ['kph-to-ms', 'KM/H to m/s Converter', 'Convert kilometers/hour to meters/second', 'utils', loadUnit, { group: 'speed' }],
    ['mph-to-ms', 'MPH to m/s Converter', 'Convert miles/hour to meters/second', 'utils', loadUnit, { group: 'speed' }],
    ['knots-to-mph', 'Knots to MPH Converter', 'Convert nautical knots to miles per hour', 'utils', loadUnit, { group: 'speed' }],
    ['sqcm-to-sqm', 'Sq CM to Sq Meters', 'Convert cm² area to square meters', 'utils', loadUnit, { group: 'area' }],
    ['sqm-to-ha', 'Sq Meters to Hectares', 'Convert m² area to hectares & acres', 'utils', loadUnit, { group: 'area' }],
    ['ha-to-sqkm', 'Hectares to Sq KM', 'Convert hectares to square kilometers', 'utils', loadUnit, { group: 'area' }],
    ['ico-to-png', 'ICO to PNG Converter', 'Convert browser .ico icons into PNG', 'images', loadImg, { to: 'image/png' }],
    ['ico-to-jpg', 'ICO to JPG Converter', 'Convert .ico icons into JPEG format', 'images', loadImg, { to: 'image/jpeg' }],
    ['ico-to-webp', 'ICO to WebP Converter', 'Convert .ico icons into lightweight WebP', 'images', loadImg, { to: 'image/webp' }],
    ['avif-to-webp', 'AVIF to WebP Converter', 'Convert AVIF images to WebP format', 'images', loadImg, { to: 'image/webp' }],
    ['png-16x16', 'Resize Icon 16×16', 'Resize favicon icons to 16×16 px', 'images', loadImg, { mode: 'resize' }],
    ['png-32x32', 'Resize Icon 32×32', 'Resize favicon icons to 32×32 px', 'images', loadImg, { mode: 'resize' }],
    ['png-48x48', 'Resize Icon 48×48', 'Resize app icons to 48×48 px', 'images', loadImg, { mode: 'resize' }],
    ['img-90-quality', 'Compress Image (90% Quality)', 'High-quality light image compression', 'images', loadImg, { mode: 'compress' }],
    ['img-75-quality', 'Compress Image (75% Quality)', 'Balanced web image compression', 'images', loadImg, { mode: 'compress' }],
    ['img-50-quality', 'Compress Image (50% Quality)', 'Aggressive file-size reduction', 'images', loadImg, { mode: 'compress' }],
    ['img-sepia-vintage', 'Vintage Photo Filter', 'Give photos a warm retro sepia look', 'images', loadImg, { mode: 'filters' }],
    ['img-high-contrast', 'High Contrast Photo Filter', 'Boost photo punch and clarity', 'images', loadImg, { mode: 'filters' }],
    ['pdf-extract-first', 'Extract First PDF Page', 'Pull page 1 out of any PDF document', 'pdf', loadPdfManip, { mode: 'extract' }],
    ['pdf-delete-first', 'Delete First PDF Page', 'Remove the cover/first page from a PDF', 'pdf', loadPdfManip, { mode: 'delete' }],
    ['pdf-add-numbers-top', 'Add PDF Page Numbers', 'Stamp page numbers across PDF pages', 'pdf', loadPdfManip, { mode: 'numbers' }],
    ['pdf-images-zip', 'Export PDF Pages as ZIP', 'Render all PDF pages into a downloadable ZIP', 'pdf', loadPdfRender, { mode: 'images' }],
    ['json-min-payload', 'Compact JSON Payload', 'Minify JSON for smaller API requests', 'dev', loadDevFmt, { mode: 'json-minify' }],
    ['css-beautify-code', 'Format CSS Stylesheet', 'Expand minified CSS with 2-space indent', 'dev', loadDevFmt, { mode: 'css-format' }],
    ['html-beautify-code', 'Format HTML Markup', 'Indent nested HTML tags cleanly', 'dev', loadDevFmt, { mode: 'html-format' }],
    ['xml-min-to-pretty', 'Indent XML Document', 'Format compact XML onto readable lines', 'dev', loadDevFmt, { mode: 'xml-format' }],
    ['yaml-to-json-cfg', 'Convert YAML Config to JSON', 'Transform YAML pipelines into JSON', 'dev', loadDevFmt, { mode: 'yaml-to-json' }],
    ['json-to-yaml-cfg', 'Convert JSON to YAML Config', 'Transform JSON configs into YAML', 'dev', loadDevFmt, { mode: 'json-to-yaml' }],
    ['dec-to-octal', 'Decimal to Octal', 'Convert base-10 integers to base-8 octal', 'data', loadData('NumberBaseConverter'), undefined],
    ['hex-to-bin', 'Hex to Binary', 'Convert hexadecimal numbers to binary', 'data', loadData('NumberBaseConverter'), undefined],
    ['bin-to-hex', 'Binary to Hex', 'Convert binary strings to hexadecimal', 'data', loadData('NumberBaseConverter'), undefined],
    ['tsv-to-csv', 'TSV to CSV Converter', 'Convert tab-separated data into CSV', 'data', loadData('DataWorkbench'), { mode: 'json-to-csv' }],
    ['md-to-html-export', 'Markdown to HTML Export', 'Convert Markdown notes into clean HTML', 'text', () => import('../tools/text/TextTools').then((m) => ({ default: m.MarkdownEditor })), undefined],
    ['text-dedupe-words', 'Deduplicate List Items', 'Remove repeated lines from lists locally', 'text', loadText('LineCleaner'), undefined],
    ['text-extract-ips', 'Extract Emails & Links', 'Pull contact emails & URLs from raw text', 'text', loadText('LineCleaner'), undefined],
    ['lorem-5-paras', '5-Paragraph Lorem Ipsum', 'Generate 5 placeholder text paragraphs', 'text', loadText('TextCipherTool'), { mode: 'lorem' }],
    ['rgb-to-hsl', 'RGB to HSL Converter', 'Convert RGB values to HSL color format', 'design', loadDesign('ColorConverter'), undefined],
    ['rgb-to-oklch', 'RGB to OKLCH Converter', 'Convert RGB colors to CSS OKLCH', 'design', loadDesign('ColorConverter'), undefined],
    ['oklch-to-hex', 'OKLCH / Color Picker', 'Pick colors and inspect OKLCH & HEX values', 'design', loadDesign('ColorConverter'), undefined],
    ['achromatopsia-sim', 'Grayscale Vision Simulator', 'Preview palettes in achromatopsia mode', 'design', loadDesignEx('ColorBlindnessSim'), undefined]
  ].map(([id, name, desc, cat, loader, params]) =>
    item(id as string, name as string, desc as string, cat as CategoryId, 'Wrench', loader as ToolDef['load'], params ? { params: params as Record<string, string> } : {})
  )
];

export const PERMUTATION_TOOLS: ToolDef[] = [
  ...imagePairs,
  ...imagePresets,
  ...pdfPresets,
  ...devAndSecSplits,
  ...textSplits,
  ...designSplits,
  ...utilSplits,
  ...EXTRA_EXPANDED
];
