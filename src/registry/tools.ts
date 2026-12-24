import type { ToolDef } from '../types';
import { PERMUTATION_TOOLS } from './permutations';

const loadSocialMore = (name: 'YouTubeThumbnailTool' | 'YouTubeTimestampTool' | 'YouTubeEmbedGen' | 'InstagramGridSplitter' | 'SocialQuoteCard' | 'HashtagCleaner') => () =>
  import('../tools/business/SocialCreatorMore').then((m) => ({ default: m[name] }));
const loadSecMore = (name: 'PiiRedactor' | 'RsaKeyGenerator') => () =>
  import('../tools/security/PrivacyMore').then((m) => ({ default: m[name] }));
const loadImgRedact = (name: 'ImageRedactTool' | 'CodeToImageStudio') => () =>
  import('../tools/images/ImageRedactAndCode').then((m) => ({ default: m[name] }));
const loadPdfExtra = () => import('../tools/pdf/PdfExtraTools').then((m) => ({ default: m.PdfExtraTool }));
const loadFinal = (name: 'BarcodeGenerator' | 'QrScannerTool' | 'TailwindColorMatcher' | 'MarkdownTableBuilder' | 'LoanAmortization' | 'ThreadSplitter') => () =>
  import('../tools/utils/FinalBonusTools').then((m) => ({ default: m[name] }));
const loadDevBonus = (name: 'LlmTokenEstimator' | 'JsonToTsZod' | 'JwtSignerTool' | 'OpenGraphPreviewer' | 'RobotsSitemapGen') => () =>
  import('../tools/dev/DevBonusTools').then((m) => ({ default: m[name] }));
const loadImgBonus = (name: 'ImageBase64Tool' | 'SvgToJsxTool' | 'MemeGenerator' | 'ImageCompareSlider') => () =>
  import('../tools/images/ImageBonusTools').then((m) => ({ default: m[name] }));
const loadUtilBonus = (name: 'ExpenseSplitter' | 'StopwatchTool' | 'BrowserPrivacyInspector') => () =>
  import('../tools/utils/UtilBonusTools').then((m) => ({ default: m[name] }));
const loadImgPassport = (name: 'PassportGridMaker' | 'StickerPackMaker') => () =>
  import('../tools/images/PassportAndStickers').then((m) => ({ default: m[name] }));
const loadPdfTarget = (name: 'PdfTargetCompress' | 'OfficeEpubToPdf') => () =>
  import('../tools/pdf/PdfTargetCompress').then((m) => ({ default: m[name] }));
const loadAiDev = (name: 'McpConfigValidator' | 'AgentsMdGenerator') => () =>
  import('../tools/dev/AiDevTools').then((m) => ({ default: m[name] }));
const loadCareer = (name: 'AtsResumeChecker' | 'ImpactBulletScorer' | 'CoverLetterAudit') => () =>
  import('../tools/career/CareerTools').then((m) => ({ default: m[name] }));
const loadImg = (name: 'ImageEditor' | 'ImageColorPicker' | 'FaviconGenerator' | 'PlaceholderGenerator') => () =>
  import('../tools/images/ImageWorkbench').then((m) => ({ default: m[name] }));
const loadImgExtra = (name: 'ImageMockup' | 'CollageMaker' | 'AsciiArtTool' | 'ImageExifTool' | 'SpriteSheetPacker') => () =>
  import('../tools/images/ImageExtras').then((m) => ({ default: m[name] }));
const loadImgHeavy = (name: 'HeicConverter' | 'AiBgRemover') => () =>
  import('../tools/images/HeavyImageTools').then((m) => ({ default: m[name] }));
const loadPdfVisual = (name: 'PdfVisualReorder' | 'DocxToPdf') => () =>
  import('../tools/pdf/PdfVisualTools').then((m) => ({ default: m[name] }));
const loadDevMore = (name: 'TomlTool' | 'BcryptTool' | 'GitignoreLicenseTool' | 'QueryStringTool') => () =>
  import('../tools/dev/DevMore').then((m) => ({ default: m[name] }));
const loadXpath = () => import('../tools/data/XmlXpathTool').then((m) => ({ default: m.XmlXpathTester }));
const loadDesignMore = (name: 'CssClipPathTool' | 'CssPatternTool') => () =>
  import('../tools/design/DesignMore').then((m) => ({ default: m[name] }));
const loadMediaMore = (name: 'ScreenAudioRecorder' | 'BpmMetronomeTool') => () =>
  import('../tools/media/MediaMore').then((m) => ({ default: m[name] }));
const loadUtilMore = (name: 'RandomizerTool' | 'BusinessDaysCalc') => () =>
  import('../tools/utils/UtilMore').then((m) => ({ default: m[name] }));
const loadPdf = (name: 'PdfMerge' | 'PdfManipulate' | 'ImagesToPdf' | 'PdfSigner') => () =>
  import('../tools/pdf/PdfTools').then((m) => ({ default: m[name] }));
const loadPdfRender = () => import('../tools/pdf/PdfRenderTools').then((m) => ({ default: m.PdfRenderTool }));
const loadDev = (name: 'CodeFormatter' | 'EncoderTool' | 'JwtDecoder' | 'RegexTester') => () =>
  import('../tools/dev/DevTools').then((m) => ({ default: m[name] }));
const loadDevEx = (name: 'CronExplainer' | 'CidrCalculator' | 'CurlConverter' | 'IdGenerator' | 'ChmodCalculator' | 'EnvValidator' | 'HttpStatusRef') => () =>
  import('../tools/dev/DevExtras').then((m) => ({ default: m[name] }));
const loadDataEx = (name: 'JsonPathTester' | 'JsonSchemaValidator' | 'JsonDiffTool') => () =>
  import('../tools/data/DataExtras').then((m) => ({ default: m[name] }));
const loadDesignEx = (name: 'ColorBlindnessSim' | 'FlexGridPlayground' | 'TypeScaleCalculator') => () =>
  import('../tools/design/DesignExtras').then((m) => ({ default: m[name] }));
const loadTotp = () => import('../tools/security/TotpTool').then((m) => ({ default: m.TotpGenerator }));
const loadUtilEx = (name: 'ScientificCalc' | 'PercentCalc' | 'DateAgeCalc') => () =>
  import('../tools/utils/UtilExtras').then((m) => ({ default: m[name] }));
const loadFileSplit = () => import('../tools/files/FileSplitter').then((m) => ({ default: m.FileSplitterJoiner }));
const loadBizEx = (name: 'SocialCharCounter' | 'FreelanceRateCalc') => () =>
  import('../tools/business/BusinessExtras').then((m) => ({ default: m[name] }));
const loadData = (name: 'DataWorkbench' | 'DatasetStats' | 'NumberBaseConverter' | 'JsonFlattenTool' | 'FakeDataGenerator') => () =>
  import('../tools/data/DataTools').then((m) => ({ default: m[name] }));
const loadDesign = (name: 'ColorConverter' | 'ContrastChecker' | 'CssGenerator' | 'SvgOptimizer' | 'FontInspector') => () =>
  import('../tools/design/DesignTools').then((m) => ({ default: m[name] }));
const loadText = (name: 'TextCounter' | 'CaseConverter' | 'LineCleaner' | 'TextDiffTool' | 'MarkdownEditor' | 'TextCipherTool') => () =>
  import('../tools/text/TextTools').then((m) => ({ default: m[name] }));
const loadUnit = () => import('../tools/utils/UnitConverters').then((m) => ({ default: m.UnitConverter }));
const loadUtil = (name: 'QrGenerator' | 'FinanceCalculator' | 'TimestampTool' | 'FocusTimer' | 'BmiCalculator') => () =>
  import('../tools/utils/UtilTools').then((m) => ({ default: m[name] }));
const loadSec = (name: 'PasswordGenerator' | 'HashGenerator' | 'AesEncryptTool' | 'AesFileTool' | 'TokenGenerator') => () =>
  import('../tools/security/SecurityTools').then((m) => ({ default: m[name] }));
const loadMedia = (name: 'AudioWorkbench' | 'ToneGenerator' | 'VideoFrameExtractor' | 'SubtitleTool' | 'AspectRatioCalc') => () =>
  import('../tools/media/MediaTools').then((m) => ({ default: m[name] }));
const loadFfmpeg = () => import('../tools/media/FfmpegConverter').then((m) => ({ default: m.FfmpegConverter }));
const loadFiles = (name: 'ZipCreator' | 'ZipExtractor' | 'HexAndMagicTool' | 'FileChecksumTool' | 'BatchRenamer') => () =>
  import('../tools/files/FileTools').then((m) => ({ default: m[name] }));
const loadBiz = (name: 'InvoiceBuilder' | 'SafeZonePreviewer' | 'SocialCropPack' | 'ScriptTimer' | 'UtmBuilder') => () =>
  import('../tools/business/BusinessTools').then((m) => ({ default: m[name] }));

const CORE_TOOLS: ToolDef[] = [
  // ── IMAGES ─────────────────────────────────────────────
  { id: 'img-convert', name: 'Image Converter', description: 'Convert images between PNG, JPG, WebP, BMP & ICO locally', category: 'images', icon: 'RefreshCw', accepts: ['image', 'svg'], keywords: ['convert', 'format', 'png', 'jpg', 'webp'], featured: true, load: loadImg('ImageEditor') },
  { id: 'img-compress', name: 'Image Compressor', description: 'Shrink file sizes with live quality slider & byte savings', category: 'images', icon: 'Minimize2', accepts: ['image'], params: { mode: 'compress', to: 'image/webp' }, keywords: ['compress', 'reduce', 'optimize', 'smaller'], featured: true, load: loadImg('ImageEditor') },
  { id: 'img-resize', name: 'Image Resizer', description: 'Resize by exact pixels with locked aspect ratio', category: 'images', icon: 'Maximize2', accepts: ['image', 'svg'], params: { mode: 'resize' }, keywords: ['dimensions', 'scale', 'width', 'height'], load: loadImg('ImageEditor') },
  { id: 'img-crop', name: 'Image Cropper', description: 'Crop photos to 1:1, 16:9, 9:16, 4:5, or 4:3 presets', category: 'images', icon: 'Crop', accepts: ['image'], params: { mode: 'crop' }, keywords: ['aspect', 'trim'], load: loadImg('ImageEditor') },
  { id: 'img-rotate', name: 'Rotate & Flip Image', description: 'Rotate 90°/180°/270° and mirror horizontally or vertically', category: 'images', icon: 'RotateCw', accepts: ['image'], params: { mode: 'rotate' }, load: loadImg('ImageEditor') },
  { id: 'img-filters', name: 'Photo Filters & Adjust', description: 'Tune brightness, contrast, saturation, blur, sepia & hue', category: 'images', icon: 'Sliders', accepts: ['image'], params: { mode: 'filters' }, load: loadImg('ImageEditor') },
  { id: 'img-grayscale', name: 'Grayscale Converter', description: 'Turn color photos into crisp black-and-white images', category: 'images', icon: 'Contrast', accepts: ['image'], params: { mode: 'grayscale' }, keywords: ['bw', 'monochrome'], load: loadImg('ImageEditor') },
  { id: 'img-round', name: 'Rounded Corners Maker', description: 'Round corners & add padding with transparent PNG export', category: 'images', icon: 'Square', accepts: ['image'], params: { mode: 'round', to: 'image/png' }, load: loadImg('ImageEditor') },
  { id: 'img-watermark', name: 'Add Watermark', description: 'Stamp custom text or tiled watermarks on any image', category: 'images', icon: 'Stamp', accepts: ['image'], params: { mode: 'watermark' }, load: loadImg('ImageEditor') },
  { id: 'img-batch', name: 'Batch Image Processor', description: 'Convert, resize & compress multiple images into a ZIP', category: 'images', icon: 'Layers', accepts: ['image'], params: { mode: 'batch', to: 'image/webp' }, load: loadImg('ImageEditor') },
  { id: 'png-to-jpg', name: 'PNG to JPG', description: 'Convert transparent PNG files to smaller JPEG images', category: 'images', icon: 'ArrowRightLeft', accepts: ['image'], params: { to: 'image/jpeg' }, load: loadImg('ImageEditor') },
  { id: 'png-to-webp', name: 'PNG to WebP', description: 'Convert PNG to lightweight WebP for faster websites', category: 'images', icon: 'ArrowRightLeft', accepts: ['image'], params: { to: 'image/webp' }, load: loadImg('ImageEditor') },
  { id: 'jpg-to-png', name: 'JPG to PNG', description: 'Convert JPEG photos into lossless PNG format', category: 'images', icon: 'ArrowRightLeft', accepts: ['image'], params: { to: 'image/png' }, load: loadImg('ImageEditor') },
  { id: 'jpg-to-webp', name: 'JPG to WebP', description: 'Convert JPEG images into modern WebP format', category: 'images', icon: 'ArrowRightLeft', accepts: ['image'], params: { to: 'image/webp' }, load: loadImg('ImageEditor') },
  { id: 'webp-to-png', name: 'WebP to PNG', description: 'Convert WebP files back to universal PNG', category: 'images', icon: 'ArrowRightLeft', accepts: ['image'], params: { to: 'image/png' }, load: loadImg('ImageEditor') },
  { id: 'svg-to-png', name: 'SVG to PNG', description: 'Rasterize vector SVG graphics to crisp PNG or JPG', category: 'images', icon: 'FileImage', accepts: ['svg'], params: { to: 'image/png' }, load: loadImg('ImageEditor') },
  { id: 'img-to-ico', name: 'Image to ICO', description: 'Export any square graphic as a browser .ico icon', category: 'images', icon: 'AppWindow', accepts: ['image', 'svg'], params: { to: 'image/x-icon' }, load: loadImg('ImageEditor') },
  { id: 'webp-to-jpg', name: 'WebP to JPG', description: 'Convert WebP images into universal JPEG format', category: 'images', icon: 'ArrowRightLeft', accepts: ['image'], params: { to: 'image/jpeg' }, load: loadImg('ImageEditor') },
  { id: 'bmp-to-png', name: 'BMP to PNG', description: 'Convert uncompressed BMP bitmaps to lossless PNG', category: 'images', icon: 'ArrowRightLeft', accepts: ['image'], params: { to: 'image/png' }, load: loadImg('ImageEditor') },
  { id: 'bmp-to-jpg', name: 'BMP to JPG', description: 'Compress BMP bitmaps into lightweight JPEG images', category: 'images', icon: 'ArrowRightLeft', accepts: ['image'], params: { to: 'image/jpeg' }, load: loadImg('ImageEditor') },
  { id: 'gif-to-png', name: 'GIF to PNG', description: 'Extract & convert GIF frames to crisp PNG', category: 'images', icon: 'ArrowRightLeft', accepts: ['image'], params: { to: 'image/png' }, load: loadImg('ImageEditor') },
  { id: 'avif-to-png', name: 'AVIF to PNG', description: 'Decode AVIF photos into standard PNG format', category: 'images', icon: 'ArrowRightLeft', accepts: ['image'], params: { to: 'image/png' }, load: loadImg('ImageEditor') },
  { id: 'avif-to-jpg', name: 'AVIF to JPG', description: 'Convert AVIF images to widely compatible JPG', category: 'images', icon: 'ArrowRightLeft', accepts: ['image'], params: { to: 'image/jpeg' }, load: loadImg('ImageEditor') },
  { id: 'svg-to-webp', name: 'SVG to WebP', description: 'Rasterize SVG vector graphics directly into WebP', category: 'images', icon: 'FileImage', accepts: ['svg'], params: { to: 'image/webp' }, load: loadImg('ImageEditor') },
  { id: 'img-blur', name: 'Image Blur & Soften', description: 'Apply smooth Gaussian blur to photos locally', category: 'images', icon: 'Sliders', accepts: ['image'], params: { mode: 'filters' }, load: loadImg('ImageEditor') },
  { id: 'img-info', name: 'Image Dimensions Inspector', description: 'Check exact px size, aspect ratio & megapixels', category: 'images', icon: 'ScanSearch', accepts: ['image'], load: loadImgExtra('ImageExifTool') },
  { id: 'heic-converter', name: 'HEIC Converter', description: 'Convert iPhone .heic/.heif photos to JPG, PNG or WebP', category: 'images', icon: 'Smartphone', accepts: ['heic'], heavy: 'HEIC', keywords: ['iphone', 'heif', 'apple'], featured: true, load: loadImgHeavy('HeicConverter') },
  { id: 'ai-bg-remover', name: 'AI Background Remover', description: 'Cut out subjects locally in your browser with ONNX AI', category: 'images', icon: 'Sparkles', accepts: ['image'], heavy: 'AI', keywords: ['cutout', 'transparent', 'remove background', 'erase'], featured: true, load: loadImgHeavy('AiBgRemover') },
  { id: 'img-color-picker', name: 'Image Color Picker', description: 'Sample exact pixels and extract dominant color palettes', category: 'images', icon: 'Pipette', accepts: ['image'], load: loadImg('ImageColorPicker') },
  { id: 'favicon-pack', name: 'Favicon Pack Generator', description: 'Generate ICO, Apple Touch Icon, PWA PNGs & HTML tags', category: 'images', icon: 'Globe', accepts: ['image', 'svg'], load: loadImg('FaviconGenerator') },
  { id: 'placeholder-gen', name: 'Placeholder Image', description: 'Create custom sized PNG/SVG placeholder graphics', category: 'images', icon: 'LayoutTemplate', load: loadImg('PlaceholderGenerator') },
  { id: 'img-mockup', name: 'Screenshot Mockup', description: 'Frame screenshots in macOS windows over soft gradients', category: 'images', icon: 'Monitor', accepts: ['image'], featured: true, load: loadImgExtra('ImageMockup') },
  { id: 'img-collage', name: 'Photo Collage Maker', description: 'Arrange multiple images into a clean customizable grid', category: 'images', icon: 'LayoutGrid', accepts: ['image'], load: loadImgExtra('CollageMaker') },
  { id: 'img-ascii', name: 'Image to ASCII Art', description: 'Turn photos into monospace ASCII character art', category: 'images', icon: 'Terminal', accepts: ['image'], load: loadImgExtra('AsciiArtTool') },
  { id: 'img-exif', name: 'EXIF Viewer & Stripper', description: 'Inspect hidden metadata markers & export a clean copy', category: 'images', icon: 'Shield', accepts: ['image'], keywords: ['gps', 'metadata', 'privacy', 'scrub'], load: loadImgExtra('ImageExifTool') },
  { id: 'sprite-packer', name: 'Sprite Sheet Packer', description: 'Pack icons into one PNG sprite sheet with CSS classes', category: 'images', icon: 'Grid3x3', accepts: ['image'], load: loadImgExtra('SpriteSheetPacker') },
  { id: 'passport-grid', name: 'Passport & USCIS 2×2 4×6 Grid', description: 'Crop USCIS 2×2 / EU 35×45 mm photos onto a printable 4×6 sheet', category: 'images', icon: 'LayoutGrid', accepts: ['image'], featured: true, load: loadImgPassport('PassportGridMaker') },
  { id: 'img-base64', name: 'Image ↔ Base64 Data URI', description: 'Convert images to inline Base64 data URIs or decode back', category: 'images', icon: 'Binary', accepts: ['image'], load: loadImgBonus('ImageBase64Tool') },
  { id: 'meme-maker', name: 'Meme & Caption Maker', description: 'Add bold outlined top & bottom captions onto any image', category: 'images', icon: 'Type', accepts: ['image'], load: loadImgBonus('MemeGenerator') },
  { id: 'img-compare', name: 'Before / After Image Slider', description: 'Compare two images side-by-side with a draggable split bar', category: 'images', icon: 'Sliders', accepts: ['image'], load: loadImgBonus('ImageCompareSlider') },
  { id: 'img-redact', name: 'Image Blur & Redact', description: 'Drag boxes to pixelate or black-out sensitive areas locally', category: 'images', icon: 'Eye', accepts: ['image'], load: loadImgRedact('ImageRedactTool') },
  { id: 'code-to-image', name: 'Code-to-Image Studio', description: 'Turn code snippets into gradient-backed PNG cards', category: 'images', icon: 'Code2', load: loadImgRedact('CodeToImageStudio') },

  // ── PDF & DOCUMENTS ────────────────────────────────────
  { id: 'pdf-merge', name: 'Merge PDFs', description: 'Combine multiple PDFs in custom order locally', category: 'pdf', icon: 'Files', accepts: ['pdf'], featured: true, load: loadPdf('PdfMerge') },
  { id: 'pdf-split', name: 'Split PDF Pages', description: 'Burst every page into individual PDFs inside a ZIP', category: 'pdf', icon: 'Scissors', accepts: ['pdf'], load: loadPdf('PdfManipulate') },
  { id: 'pdf-extract', name: 'Extract PDF Pages', description: 'Pull specific page ranges (e.g. 1-3, 6) into a new PDF', category: 'pdf', icon: 'FileOutput', accepts: ['pdf'], params: { mode: 'extract' }, load: loadPdf('PdfManipulate') },
  { id: 'pdf-delete', name: 'Delete PDF Pages', description: 'Remove unwanted pages and save a trimmed PDF', category: 'pdf', icon: 'FileMinus2', accepts: ['pdf'], params: { mode: 'delete' }, load: loadPdf('PdfManipulate') },
  { id: 'pdf-rotate', name: 'Rotate PDF Pages', description: 'Rotate all PDF pages by 90°, 180°, or 270°', category: 'pdf', icon: 'RotateCw', accepts: ['pdf'], params: { mode: 'rotate' }, load: loadPdf('PdfManipulate') },
  { id: 'pdf-watermark', name: 'Watermark PDF', description: 'Stamp translucent diagonal text across every page', category: 'pdf', icon: 'Stamp', accepts: ['pdf'], params: { mode: 'watermark' }, load: loadPdf('PdfManipulate') },
  { id: 'pdf-numbers', name: 'PDF Page Numbers', description: 'Add clean "1 / N" footer numbers to PDF documents', category: 'pdf', icon: 'Hash', accepts: ['pdf'], params: { mode: 'numbers' }, load: loadPdf('PdfManipulate') },
  { id: 'pdf-bates', name: 'PDF Bates Numbering', description: 'Stamp sequential legal Bates IDs (DOC-00001...)', category: 'pdf', icon: 'ListOrdered', accepts: ['pdf'], params: { mode: 'bates' }, load: loadPdf('PdfManipulate') },
  { id: 'pdf-metadata', name: 'Edit PDF Metadata', description: 'View and update PDF title, author, subject & keywords', category: 'pdf', icon: 'FileCog', accepts: ['pdf'], params: { mode: 'metadata' }, load: loadPdf('PdfManipulate') },
  { id: 'pdf-scrub', name: 'Scrub PDF Metadata', description: 'Rebuild a PDF with all identifying metadata removed', category: 'pdf', icon: 'Eraser', accepts: ['pdf'], params: { mode: 'scrub' }, load: loadPdf('PdfManipulate') },
  { id: 'pdf-flatten', name: 'Flatten & Optimize PDF', description: 'Flatten form fields and repack with object streams', category: 'pdf', icon: 'Minimize2', accepts: ['pdf'], params: { mode: 'flatten' }, load: loadPdf('PdfManipulate') },
  { id: 'images-to-pdf', name: 'Images to PDF', description: 'Combine PNG, JPG & WebP images into a neat PDF', category: 'pdf', icon: 'FilePlus2', accepts: ['image'], featured: true, load: loadPdf('ImagesToPdf') },
  { id: 'pdf-sign', name: 'Sign PDF', description: 'Draw your signature and stamp it onto any PDF page', category: 'pdf', icon: 'PenTool', accepts: ['pdf'], load: loadPdf('PdfSigner') },
  { id: 'pdf-to-images', name: 'PDF to Images', description: 'Render every PDF page as crisp PNG or JPG inside a ZIP', category: 'pdf', icon: 'Images', accepts: ['pdf'], params: { mode: 'images' }, load: loadPdfRender },
  { id: 'pdf-to-text', name: 'PDF to Text', description: 'Extract readable plain text from PDF documents', category: 'pdf', icon: 'FileText', accepts: ['pdf'], params: { mode: 'text' }, load: loadPdfRender },
  { id: 'pdf-reorder', name: 'Reorder PDF Pages (Visual)', description: 'View page thumbnails, reorder, rotate & remove pages', category: 'pdf', icon: 'LayoutGrid', accepts: ['pdf'], featured: true, load: loadPdfVisual('PdfVisualReorder') },
  { id: 'docx-to-pdf', name: 'Word (.docx) to PDF', description: 'Preview .docx documents locally & save as clean PDF', category: 'pdf', icon: 'FileText', accepts: ['zip'], acceptExts: ['docx'], load: loadPdfVisual('DocxToPdf') },
  { id: 'pdf-target-kb', name: 'Compress PDF to Target KB/MB', description: 'Shrink PDFs under 200 KB, 1 MB, or 2 MB upload limits', category: 'pdf', icon: 'Minimize2', accepts: ['pdf'], featured: true, load: loadPdfTarget('PdfTargetCompress') },
  { id: 'xlsx-to-pdf', name: 'Excel (.xlsx) to PDF', description: 'Parse .xlsx spreadsheets locally & save as printable PDF', category: 'pdf', icon: 'FileSpreadsheet', accepts: ['zip'], acceptExts: ['xlsx'], params: { mode: 'xlsx' }, load: loadPdfTarget('OfficeEpubToPdf') },
  { id: 'epub-to-pdf', name: 'EPUB eBook to PDF', description: 'Extract & render .epub chapters into a clean printable PDF', category: 'pdf', icon: 'FileText', accepts: ['zip'], acceptExts: ['epub'], params: { mode: 'epub' }, load: loadPdfTarget('OfficeEpubToPdf') },
  { id: 'pdf-delete-blank', name: 'PDF Delete Blank Pages', description: 'Auto-detect & remove empty blank pages from scanned PDFs', category: 'pdf', icon: 'FileMinus2', accepts: ['pdf'], params: { mode: 'blank' }, load: loadPdfExtra },
  { id: 'pdf-to-markdown', name: 'PDF to Markdown (.md)', description: 'Extract PDF document text as structured Markdown', category: 'pdf', icon: 'FileText', accepts: ['pdf'], params: { mode: 'markdown' }, load: loadPdfExtra },

  // ── DEVELOPER & CODE ───────────────────────────────────
  { id: 'json-format', name: 'JSON Formatter & Validator', description: 'Pretty-print, indent, and validate JSON locally', category: 'dev', icon: 'Braces', accepts: ['json', 'text'], params: { mode: 'json-format' }, featured: true, load: loadDev('CodeFormatter') },
  { id: 'json-minify', name: 'JSON Minifier', description: 'Strip whitespace for compact JSON payloads', category: 'dev', icon: 'Minimize2', accepts: ['json'], params: { mode: 'json-minify' }, load: loadDev('CodeFormatter') },
  { id: 'json-to-yaml', name: 'JSON to YAML', description: 'Convert JSON objects cleanly into YAML config', category: 'dev', icon: 'ArrowRightLeft', accepts: ['json'], params: { mode: 'json-to-yaml' }, load: loadDev('CodeFormatter') },
  { id: 'yaml-to-json', name: 'YAML to JSON', description: 'Parse YAML configs into formatted JSON', category: 'dev', icon: 'ArrowRightLeft', accepts: ['yaml', 'text'], params: { mode: 'yaml-to-json' }, load: loadDev('CodeFormatter') },
  { id: 'yaml-format', name: 'YAML Formatter', description: 'Validate and re-indent YAML configuration files', category: 'dev', icon: 'FileCode2', accepts: ['yaml'], params: { mode: 'yaml-format' }, load: loadDev('CodeFormatter') },
  { id: 'json-to-xml', name: 'JSON to XML', description: 'Serialize JSON structures into formatted XML', category: 'dev', icon: 'Code2', accepts: ['json'], params: { mode: 'json-to-xml' }, load: loadDev('CodeFormatter') },
  { id: 'xml-to-json', name: 'XML to JSON', description: 'Parse XML documents into readable JSON', category: 'dev', icon: 'Code2', accepts: ['xml'], params: { mode: 'xml-to-json' }, load: loadDev('CodeFormatter') },
  { id: 'xml-format', name: 'XML Formatter', description: 'Pretty-print and indent XML documents', category: 'dev', icon: 'FileCode', accepts: ['xml'], params: { mode: 'xml-format' }, load: loadDev('CodeFormatter') },
  { id: 'sql-format', name: 'SQL Formatter', description: 'Format messy SQL queries onto clean readable lines', category: 'dev', icon: 'Database', accepts: ['text'], params: { mode: 'sql-format' }, load: loadDev('CodeFormatter') },
  { id: 'css-format', name: 'CSS Beautifier', description: 'Expand minified CSS rules with clean indentation', category: 'dev', icon: 'FileCode2', accepts: ['text'], params: { mode: 'css-format' }, load: loadDev('CodeFormatter') },
  { id: 'css-minify', name: 'CSS Minifier', description: 'Strip comments and spaces from CSS stylesheets', category: 'dev', icon: 'Minimize2', accepts: ['text'], params: { mode: 'css-minify' }, load: loadDev('CodeFormatter') },
  { id: 'html-format', name: 'HTML Beautifier', description: 'Indent nested HTML markup cleanly', category: 'dev', icon: 'FileCode', accepts: ['xml', 'text'], params: { mode: 'html-format' }, load: loadDev('CodeFormatter') },
  { id: 'html-minify', name: 'HTML Minifier', description: 'Compress HTML by stripping comments and extra spaces', category: 'dev', icon: 'Minimize2', accepts: ['xml', 'text'], params: { mode: 'html-minify' }, load: loadDev('CodeFormatter') },
  { id: 'js-minify', name: 'JS Minifier', description: 'Quickly strip comments and whitespace from JS snippets', category: 'dev', icon: 'Minimize2', accepts: ['text'], params: { mode: 'js-minify' }, load: loadDev('CodeFormatter') },
  { id: 'base64', name: 'Base64 Encoder / Decoder', description: 'UTF-8 safe Base64 encode & decode instantly', category: 'dev', icon: 'Binary', params: { kind: 'base64' }, load: loadDev('EncoderTool') },
  { id: 'url-encode', name: 'URL Encoder / Decoder', description: 'Escape or unescape URL query strings safely', category: 'dev', icon: 'Link2', params: { kind: 'url' }, load: loadDev('EncoderTool') },
  { id: 'html-entities', name: 'HTML Entity Encoder', description: 'Escape & unescape HTML characters like &lt; &amp;', category: 'dev', icon: 'Code', params: { kind: 'html' }, load: loadDev('EncoderTool') },
  { id: 'hex-encode', name: 'Text ↔ Hex Converter', description: 'Convert UTF-8 strings to hex bytes and back', category: 'dev', icon: 'Hash', params: { kind: 'hex' }, load: loadDev('EncoderTool') },
  { id: 'unicode-escape', name: 'Unicode Escape Tool', description: 'Convert text to \\uXXXX escapes and back', category: 'dev', icon: 'Languages', params: { kind: 'unicode' }, load: loadDev('EncoderTool') },
  { id: 'binary-encode', name: 'Text ↔ Binary Converter', description: 'Convert text strings to 8-bit binary and back', category: 'dev', icon: 'Binary', params: { kind: 'binary' }, load: loadDev('EncoderTool') },
  { id: 'json-escape', name: 'JSON String Escape', description: 'Escape/unescape raw strings for JSON literals', category: 'dev', icon: 'Quote', params: { kind: 'json-escape' }, load: loadDev('EncoderTool') },
  { id: 'jwt-decoder', name: 'JWT Decoder & Inspector', description: 'Decode JWT header, payload & expiry timestamp locally', category: 'dev', icon: 'KeyRound', featured: true, load: loadDev('JwtDecoder') },
  { id: 'regex-tester', name: 'Regex Tester', description: 'Test JavaScript regular expressions with live matches', category: 'dev', icon: 'Regex', load: loadDev('RegexTester') },
  { id: 'cron-explainer', name: 'Cron Expression Explainer', description: 'Decode 5-field cron schedules into plain English', category: 'dev', icon: 'Clock', load: loadDevEx('CronExplainer') },
  { id: 'cidr-calc', name: 'IPv4 CIDR Subnet Calc', description: 'Compute network, broadcast, mask & usable host ranges', category: 'dev', icon: 'Network', load: loadDevEx('CidrCalculator') },
  { id: 'curl-converter', name: 'cURL Code Converter', description: 'Convert cURL commands to Fetch, Axios, or Python', category: 'dev', icon: 'Terminal', load: loadDevEx('CurlConverter') },
  { id: 'id-generator', name: 'UUID / ULID / NanoID', description: 'Bulk-generate cryptographically random unique IDs', category: 'dev', icon: 'Fingerprint', load: loadDevEx('IdGenerator') },
  { id: 'chmod-calc', name: 'Chmod Calculator', description: 'Interactive Unix permission checkboxes ↔ octal', category: 'dev', icon: 'Lock', load: loadDevEx('ChmodCalculator') },
  { id: 'env-validator', name: '.env Validator & JSON', description: 'Catch duplicate or empty .env keys & export JSON', category: 'dev', icon: 'FileCheck', accepts: ['text'], load: loadDevEx('EnvValidator') },
  { id: 'http-status', name: 'HTTP Status Reference', description: 'Searchable cheatsheet for 2xx, 3xx, 4xx & 5xx codes', category: 'dev', icon: 'Server', load: loadDevEx('HttpStatusRef') },
  { id: 'toml-to-json', name: 'TOML to JSON', description: 'Parse TOML configuration files into formatted JSON', category: 'dev', icon: 'FileCode2', accepts: ['text'], params: { dir: 'toml-to-json' }, load: loadDevMore('TomlTool') },
  { id: 'json-to-toml', name: 'JSON to TOML', description: 'Convert JSON objects into clean TOML configs', category: 'dev', icon: 'FileCode', accepts: ['json'], params: { dir: 'json-to-toml' }, load: loadDevMore('TomlTool') },
  { id: 'gitignore-gen', name: '.gitignore & License Gen', description: 'Generate Node, Next.js, Python .gitignore & MIT/Apache', category: 'dev', icon: 'FileText', load: loadDevMore('GitignoreLicenseTool') },
  { id: 'query-parser', name: 'URL Query String Parser', description: 'Break URL parameters into key-value pairs & JSON', category: 'dev', icon: 'Link2', load: loadDevMore('QueryStringTool') },
  { id: 'mcp-validator', name: 'MCP Config & Secret Scanner', description: 'Validate mcp.json for Claude/Cursor & catch leaked API keys', category: 'dev', icon: 'ShieldCheck', accepts: ['json'], featured: true, load: loadAiDev('McpConfigValidator') },
  { id: 'agents-md-gen', name: 'AGENTS.md & CLAUDE.md Gen', description: 'Build & convert AGENTS.md, CLAUDE.md, GEMINI.md & .cursorrules', category: 'dev', icon: 'FileCode2', featured: true, load: loadAiDev('AgentsMdGenerator') },
  { id: 'llm-tokens', name: 'LLM Token & Cost Estimator', description: 'Estimate prompt tokens & API cost for GPT, Claude & Gemini', category: 'dev', icon: 'Calculator', accepts: ['text'], load: loadDevBonus('LlmTokenEstimator') },
  { id: 'json-to-ts', name: 'JSON → TypeScript & Zod', description: 'Generate TypeScript interfaces or Zod schemas from JSON', category: 'dev', icon: 'Braces', accepts: ['json'], load: loadDevBonus('JsonToTsZod') },
  { id: 'jwt-signer', name: 'JWT Signer (HS256)', description: 'Create & sign real HS256 JWT tokens locally via Web Crypto', category: 'dev', icon: 'KeyRound', load: loadDevBonus('JwtSignerTool') },
  { id: 'og-preview', name: 'OpenGraph & Meta Previewer', description: 'Preview Google/social cards & generate HTML meta tags', category: 'dev', icon: 'Globe', load: loadDevBonus('OpenGraphPreviewer') },
  { id: 'robots-sitemap', name: 'robots.txt & sitemap.xml Gen', description: 'Generate clean robots.txt & XML sitemaps for your domain', category: 'dev', icon: 'Server', load: loadDevBonus('RobotsSitemapGen') },

  // ── DATA & SPREADSHEETS ────────────────────────────────
  { id: 'csv-to-json', name: 'CSV to JSON', description: 'Parse CSV files into JSON with live table preview', category: 'data', icon: 'Table2', accepts: ['csv'], params: { mode: 'csv-to-json' }, featured: true, load: loadData('DataWorkbench') },
  { id: 'json-to-csv', name: 'JSON to CSV', description: 'Flatten JSON arrays into spreadsheet-ready CSV', category: 'data', icon: 'FileSpreadsheet', accepts: ['json'], params: { mode: 'json-to-csv' }, load: loadData('DataWorkbench') },
  { id: 'csv-to-md', name: 'CSV to Markdown Table', description: 'Turn CSV rows into clean GitHub Markdown tables', category: 'data', icon: 'Table', accepts: ['csv'], params: { mode: 'csv-to-md' }, load: loadData('DataWorkbench') },
  { id: 'csv-to-sql', name: 'CSV to SQL Inserts', description: 'Generate SQL INSERT statements from spreadsheet data', category: 'data', icon: 'Database', accepts: ['csv'], params: { mode: 'csv-to-sql' }, load: loadData('DataWorkbench') },
  { id: 'json-to-sql', name: 'JSON to SQL Inserts', description: 'Convert JSON record arrays to SQL INSERT scripts', category: 'data', icon: 'Database', accepts: ['json'], params: { mode: 'json-to-sql' }, load: loadData('DataWorkbench') },
  { id: 'json-to-tsv', name: 'JSON to TSV', description: 'Export JSON records as tab-separated values', category: 'data', icon: 'ArrowRightLeft', accepts: ['json'], params: { mode: 'json-to-tsv' }, load: loadData('DataWorkbench') },
  { id: 'tsv-to-json', name: 'TSV to JSON', description: 'Parse tab-separated data into JSON arrays', category: 'data', icon: 'ArrowRightLeft', accepts: ['csv', 'text'], params: { mode: 'tsv-to-json' }, load: loadData('DataWorkbench') },
  { id: 'dataset-stats', name: 'Dataset Statistics & Chart', description: 'Mean, median, min, max, std dev & bar distribution', category: 'data', icon: 'BarChart3', load: loadData('DatasetStats') },
  { id: 'number-base', name: 'Number Base Converter', description: 'Convert between Binary, Octal, Decimal, Hex & Base36', category: 'data', icon: 'Calculator', load: loadData('NumberBaseConverter') },
  { id: 'json-flatten', name: 'JSON Flatten / Unflatten', description: 'Convert nested JSON objects to dot-notation keys', category: 'data', icon: 'GitBranch', accepts: ['json'], load: loadData('JsonFlattenTool') },
  { id: 'fake-data', name: 'Sample Data Generator', description: 'Generate mock user datasets as JSON or CSV', category: 'data', icon: 'Sparkles', load: loadData('FakeDataGenerator') },
  { id: 'jsonpath-tester', name: 'JSONPath Query Tester', description: 'Query nested JSON arrays & objects with JSONPath', category: 'data', icon: 'ScanSearch', accepts: ['json'], load: loadDataEx('JsonPathTester') },
  { id: 'json-schema', name: 'JSON Schema Validator', description: 'Validate JSON payloads against a JSON Schema locally', category: 'data', icon: 'FileCheck', accepts: ['json'], load: loadDataEx('JsonSchemaValidator') },
  { id: 'json-diff', name: 'JSON Structural Diff', description: 'Compare two JSON documents by key, type & value', category: 'data', icon: 'GitCompare', accepts: ['json'], load: loadDataEx('JsonDiffTool') },
  { id: 'xml-xpath', name: 'XML XPath Tester', description: 'Run XPath queries against XML documents in browser', category: 'data', icon: 'Code2', accepts: ['xml'], load: loadXpath },

  // ── DESIGN & CSS ───────────────────────────────────────
  { id: 'color-converter', name: 'Color & OKLCH Converter', description: 'Convert HEX, RGB, HSL, OKLCH, CMYK + harmonies', category: 'design', icon: 'Palette', featured: true, load: loadDesign('ColorConverter') },
  { id: 'contrast-checker', name: 'WCAG Contrast Checker', description: 'Verify AA / AAA text-background contrast live', category: 'design', icon: 'Eye', load: loadDesign('ContrastChecker') },
  { id: 'css-gradient', name: 'CSS Gradient Generator', description: 'Build linear, radial & conic gradients visually', category: 'design', icon: 'Blend', params: { mode: 'gradient' }, load: loadDesign('CssGenerator') },
  { id: 'css-shadow', name: 'Box Shadow Generator', description: 'Tune soft elevation shadows & copy clean CSS', category: 'design', icon: 'Layers', params: { mode: 'shadow' }, load: loadDesign('CssGenerator') },
  { id: 'css-glass', name: 'Glassmorphism Generator', description: 'Preview backdrop-blur frosted glass CSS cards', category: 'design', icon: 'Square', params: { mode: 'glass' }, load: loadDesign('CssGenerator') },
  { id: 'css-radius', name: 'Border Radius Blob', description: 'Craft asymmetric rounded corners & organic shapes', category: 'design', icon: 'Circle', params: { mode: 'radius' }, load: loadDesign('CssGenerator') },
  { id: 'css-clamp', name: 'Fluid clamp() Calculator', description: 'Compute responsive CSS font-size clamp() formulas', category: 'design', icon: 'MoveHorizontal', params: { mode: 'clamp' }, load: loadDesign('CssGenerator') },
  { id: 'svg-optimizer', name: 'SVG Optimizer & Preview', description: 'Minify SVG code & inspect live rendered preview', category: 'design', icon: 'PenTool', accepts: ['svg'], load: loadDesign('SvgOptimizer') },
  { id: 'font-inspector', name: 'Font File Inspector', description: 'Preview .ttf, .otf, .woff & .woff2 font waterfalls locally', category: 'design', icon: 'Type', accepts: ['font'], load: loadDesign('FontInspector') },
  { id: 'color-blindness', name: 'Color-Blindness Simulator', description: 'Preview palettes under Protanopia, Deuteranopia & more', category: 'design', icon: 'Eye', load: loadDesignEx('ColorBlindnessSim') },
  { id: 'flex-grid', name: 'Flexbox & Grid Playground', description: 'Interactive CSS Flex & Grid layout builder with live code', category: 'design', icon: 'LayoutGrid', load: loadDesignEx('FlexGridPlayground') },
  { id: 'type-scale', name: 'Modular Type Scale', description: 'Generate harmonic rem/px typography scales & CSS tokens', category: 'design', icon: 'Type', load: loadDesignEx('TypeScaleCalculator') },
  { id: 'css-clip-path', name: 'CSS Clip-Path Generator', description: 'Design polygon clip-path shapes with live CSS output', category: 'design', icon: 'Scissors', load: loadDesignMore('CssClipPathTool') },
  { id: 'css-patterns', name: 'CSS Pattern Backgrounds', description: 'Generate pure-CSS dot, grid, stripe & checker patterns', category: 'design', icon: 'Grid3x3', load: loadDesignMore('CssPatternTool') },
  { id: 'svg-to-jsx', name: 'SVG → React JSX Component', description: 'Convert raw SVG markup into clean React TSX components', category: 'design', icon: 'Code2', accepts: ['svg'], load: loadImgBonus('SvgToJsxTool') },
  { id: 'tailwind-matcher', name: 'Nearest Tailwind Color', description: 'Find the closest Tailwind CSS palette token for any HEX', category: 'design', icon: 'Palette', load: loadFinal('TailwindColorMatcher') },

  // ── TEXT & WRITING ─────────────────────────────────────
  { id: 'text-counter', name: 'Word & Readability Counter', description: 'Count words, chars, read/speak time & Flesch score', category: 'text', icon: 'AlignLeft', accepts: ['text', 'markdown'], load: loadText('TextCounter') },
  { id: 'case-converter', name: 'Case & Slug Converter', description: 'Switch between camel, snake, kebab, Title & CONSTANT', category: 'text', icon: 'CaseSensitive', load: loadText('CaseConverter') },
  { id: 'line-cleaner', name: 'List Cleaner & Extractor', description: 'Dedupe, sort, trim, regex replace & extract emails/URLs', category: 'text', icon: 'ListFilter', accepts: ['text'], load: loadText('LineCleaner') },
  { id: 'text-diff', name: 'Text Diff Checker', description: 'Compare two text blocks with highlighted additions', category: 'text', icon: 'GitCompare', featured: true, load: loadText('TextDiffTool') },
  { id: 'markdown-editor', name: 'Markdown + KaTeX Studio', description: 'Offline split-pane Markdown editor with LaTeX math', category: 'text', icon: 'FileText', accepts: ['markdown', 'text'], load: loadText('MarkdownEditor') },
  { id: 'lorem-ipsum', name: 'Lorem Ipsum Generator', description: 'Generate clean placeholder paragraphs on demand', category: 'text', icon: 'TextQuote', params: { mode: 'lorem' }, load: loadText('TextCipherTool') },
  { id: 'rot13', name: 'ROT13 Cipher', description: 'Encode or decode ROT13 rotated text instantly', category: 'text', icon: 'Shuffle', params: { mode: 'rot13' }, load: loadText('TextCipherTool') },
  { id: 'caesar-cipher', name: 'Caesar Shift Cipher', description: 'Shift alphabet letters by any custom key (1–25)', category: 'text', icon: 'Key', params: { mode: 'caesar' }, load: loadText('TextCipherTool') },
  { id: 'morse-code', name: 'Morse Code Converter', description: 'Translate plain text into Morse dots and dashes', category: 'text', icon: 'Radio', params: { mode: 'morse' }, load: loadText('TextCipherTool') },
  { id: 'slug-gen', name: 'URL Slug Generator', description: 'Turn any heading or phrase into clean URL slugs', category: 'text', icon: 'Link2', load: loadText('CaseConverter') },
  { id: 'dedupe-lines', name: 'Remove Duplicate Lines', description: 'Strip duplicate & blank lines from lists quickly', category: 'text', icon: 'ListFilter', accepts: ['text'], load: loadText('LineCleaner') },
  { id: 'sort-lines', name: 'Sort & Number Lines', description: 'Alphabetically sort, reverse, shuffle or number lines', category: 'text', icon: 'ListOrdered', accepts: ['text'], load: loadText('LineCleaner') },
  { id: 'extract-emails', name: 'Email & URL Extractor', description: 'Pull all email addresses and links from messy text', category: 'text', icon: 'ScanSearch', accepts: ['text'], load: loadText('LineCleaner') },
  { id: 'md-table-builder', name: 'Visual Markdown Table', description: 'Edit rows & columns in a grid and copy Markdown table', category: 'text', icon: 'Table', load: loadFinal('MarkdownTableBuilder') },

  // ── UTILITIES & CALCULATORS ────────────────────────────
  { id: 'qr-generator', name: 'QR Code Generator', description: 'Create colored QR codes for URLs & WiFi as PNG/SVG', category: 'utils', icon: 'QrCode', featured: true, load: loadUtil('QrGenerator') },
  { id: 'unit-length', name: 'Length Converter', description: 'Convert m, km, cm, mm, inches, feet, yards & miles', category: 'utils', icon: 'Ruler', params: { group: 'length' }, load: loadUnit },
  { id: 'unit-weight', name: 'Weight & Mass Converter', description: 'Convert kg, g, mg, lb, oz & metric tonnes', category: 'utils', icon: 'Scale', params: { group: 'weight' }, load: loadUnit },
  { id: 'unit-temp', name: 'Temperature Converter', description: 'Convert Celsius, Fahrenheit & Kelvin accurately', category: 'utils', icon: 'Thermometer', params: { group: 'temperature' }, load: loadUnit },
  { id: 'unit-area', name: 'Area Converter', description: 'Convert m², km², ft², acres & hectares', category: 'utils', icon: 'Square', params: { group: 'area' }, load: loadUnit },
  { id: 'unit-volume', name: 'Volume Converter', description: 'Convert liters, mL, gallons, cups & fluid oz', category: 'utils', icon: 'Beaker', params: { group: 'volume' }, load: loadUnit },
  { id: 'unit-speed', name: 'Speed Converter', description: 'Convert km/h, mph, m/s, knots & ft/s', category: 'utils', icon: 'Gauge', params: { group: 'speed' }, load: loadUnit },
  { id: 'unit-data', name: 'Data Storage Converter', description: 'Convert bits, Bytes, KB, MB, GB, TB & PB', category: 'utils', icon: 'HardDrive', params: { group: 'data' }, load: loadUnit },
  { id: 'unit-time', name: 'Time Unit Converter', description: 'Convert ms, seconds, minutes, hours, days & years', category: 'utils', icon: 'Timer', params: { group: 'time' }, load: loadUnit },
  { id: 'unit-pressure', name: 'Pressure Converter', description: 'Convert Pa, kPa, bar, PSI, atm & mmHg', category: 'utils', icon: 'Gauge', params: { group: 'pressure' }, load: loadUnit },
  { id: 'unit-energy', name: 'Energy Converter', description: 'Convert Joules, calories, kcal, Wh, kWh & BTU', category: 'utils', icon: 'Zap', params: { group: 'energy' }, load: loadUnit },
  { id: 'unit-power', name: 'Power Converter', description: 'Convert Watts, kW, MW & horsepower', category: 'utils', icon: 'Zap', params: { group: 'power' }, load: loadUnit },
  { id: 'emi-calc', name: 'Loan / EMI Calculator', description: 'Monthly installment, total payment & interest breakdown', category: 'utils', icon: 'Landmark', params: { mode: 'emi' }, load: loadUtil('FinanceCalculator') },
  { id: 'sip-calc', name: 'SIP Returns Calculator', description: 'Project monthly mutual fund compounding over time', category: 'utils', icon: 'TrendingUp', params: { mode: 'sip' }, load: loadUtil('FinanceCalculator') },
  { id: 'compound-calc', name: 'Compound Interest Calc', description: 'Estimate long-term investment growth accurately', category: 'utils', icon: 'Percent', params: { mode: 'compound' }, load: loadUtil('FinanceCalculator') },
  { id: 'margin-calc', name: 'Margin & Markup Calc', description: 'Compute profit, margin % & markup % instantly', category: 'utils', icon: 'DollarSign', params: { mode: 'margin' }, load: loadUtil('FinanceCalculator') },
  { id: 'breakeven-calc', name: 'Break-Even Calculator', description: 'Find exact units & revenue needed to cover fixed costs', category: 'utils', icon: 'Target', params: { mode: 'breakeven' }, load: loadUtil('FinanceCalculator') },
  { id: 'timestamp-tool', name: 'Unix Timestamp & World Clock', description: 'Convert epoch seconds/ms & watch global time zones', category: 'utils', icon: 'Globe', load: loadUtil('TimestampTool') },
  { id: 'focus-timer', name: 'Pomodoro Focus Timer', description: 'Minimal countdown timer with quick 5/15/25/45m presets', category: 'utils', icon: 'Timer', load: loadUtil('FocusTimer') },
  { id: 'bmi-calc', name: 'BMI Calculator', description: 'Quick Body Mass Index calculation & category range', category: 'utils', icon: 'Activity', load: loadUtil('BmiCalculator') },
  { id: 'scientific-calc', name: 'Scientific Calculator', description: 'Safe math expression evaluator (trig, logs, powers)', category: 'utils', icon: 'Calculator', load: loadUtilEx('ScientificCalc') },
  { id: 'percent-calc', name: 'Percentage & Tip Splitter', description: 'Calculate % of, discounts, tips & per-person splits', category: 'utils', icon: 'Percent', load: loadUtilEx('PercentCalc') },
  { id: 'date-age-calc', name: 'Date Diff & Age Calculator', description: 'Exact years, months, days & hours between two dates', category: 'utils', icon: 'Clock', load: loadUtilEx('DateAgeCalc') },
  { id: 'business-days', name: 'Business Days Calculator', description: 'Add working days skipping weekends cleanly', category: 'utils', icon: 'Clock', load: loadUtilMore('BusinessDaysCalc') },
  { id: 'random-picker', name: 'Random Number, Dice & Coin', description: 'Roll D6 dice, flip coins, or pick random numbers', category: 'utils', icon: 'Shuffle', load: loadUtilMore('RandomizerTool') },
  { id: 'm-to-ft', name: 'Meters ↔ Feet Converter', description: 'Quick length conversion between meters, feet & inches', category: 'utils', icon: 'Ruler', params: { group: 'length' }, load: loadUnit },
  { id: 'kg-to-lbs', name: 'KG ↔ Pounds Converter', description: 'Convert kilograms, grams, pounds & ounces', category: 'utils', icon: 'Scale', params: { group: 'weight' }, load: loadUnit },
  { id: 'c-to-f', name: 'Celsius ↔ Fahrenheit', description: 'Convert °C, °F, and Kelvin temperatures accurately', category: 'utils', icon: 'Thermometer', params: { group: 'temperature' }, load: loadUnit },
  { id: 'gb-to-mb', name: 'GB ↔ MB Storage Converter', description: 'Convert bytes, KB, MB, GB, TB & bits', category: 'utils', icon: 'HardDrive', params: { group: 'data' }, load: loadUnit },
  { id: 'expense-splitter', name: 'Group Expense Splitter', description: 'Calculate minimum transfers to settle shared trip/bill costs', category: 'utils', icon: 'DollarSign', load: loadUtilBonus('ExpenseSplitter') },
  { id: 'stopwatch-laps', name: 'Stopwatch & Lap Timer', description: 'Millisecond stopwatch with split lap history locally', category: 'utils', icon: 'Timer', load: loadUtilBonus('StopwatchTool') },
  { id: 'barcode-gen', name: 'Barcode Generator (128)', description: 'Create scannable Code 128 barcodes as SVG locally', category: 'utils', icon: 'QrCode', load: loadFinal('BarcodeGenerator') },
  { id: 'qr-scanner', name: 'QR & Barcode Reader', description: 'Decode QR codes & barcodes from images locally', category: 'utils', icon: 'ScanSearch', accepts: ['image'], load: loadFinal('QrScannerTool') },
  { id: 'loan-amortization', name: 'Loan Amortization Table', description: 'Month-by-month principal vs. interest schedule + CSV', category: 'utils', icon: 'Landmark', load: loadFinal('LoanAmortization') },

  // ── SECURITY & PRIVACY ─────────────────────────────────
  { id: 'password-gen', name: 'Password Generator', description: 'Cryptographically random passwords with entropy bits', category: 'security', icon: 'KeyRound', featured: true, load: loadSec('PasswordGenerator') },
  { id: 'passphrase-gen', name: 'Passphrase Generator', description: 'Memorable diceware-style multi-word passphrases', category: 'security', icon: 'ShieldCheck', params: { mode: 'passphrase' }, load: loadSec('PasswordGenerator') },
  { id: 'hash-gen', name: 'Hash & HMAC Generator', description: 'Compute MD5, SHA-1/256/384/512 & HMAC locally', category: 'security', icon: 'Hash', load: loadSec('HashGenerator') },
  { id: 'aes-text', name: 'AES-256 Text Encryptor', description: 'Encrypt & decrypt secret messages with PBKDF2 + GCM', category: 'security', icon: 'Lock', load: loadSec('AesEncryptTool') },
  { id: 'aes-file', name: 'AES-256 File Encryptor', description: 'Lock or unlock any local file as .arkenc safely', category: 'security', icon: 'FileLock2', accepts: ['any'], load: loadSec('AesFileTool') },
  { id: 'token-gen', name: 'API Token Generator', description: 'Generate prefixed hex or Base64URL secret keys', category: 'security', icon: 'Key', load: loadSec('TokenGenerator') },
  { id: 'totp-gen', name: 'TOTP 2FA Code Generator', description: 'Generate 6-digit RFC 6238 authenticator codes locally', category: 'security', icon: 'ShieldCheck', load: loadTotp },
  { id: 'bcrypt-gen', name: 'Bcrypt Hash & Verifier', description: 'Hash passwords with bcryptjs & verify matches locally', category: 'security', icon: 'KeyRound', load: loadDevMore('BcryptTool') },
  { id: 'privacy-inspector', name: 'Browser Privacy Inspector', description: 'See what user-agent, screen, CPU & APIs your browser exposes', category: 'security', icon: 'Eye', load: loadUtilBonus('BrowserPrivacyInspector') },
  { id: 'pii-redactor', name: 'AI Prompt PII Redactor', description: 'Mask emails, phones, cards, SSNs & API keys before prompting', category: 'security', icon: 'Shield', accepts: ['text'], featured: true, load: loadSecMore('PiiRedactor') },
  { id: 'rsa-keygen', name: 'RSA Key Pair Generator', description: 'Generate 2048/4096-bit PEM public & private keys locally', category: 'security', icon: 'KeyRound', load: loadSecMore('RsaKeyGenerator') },

  // ── MEDIA (AUDIO & VIDEO) ──────────────────────────────
  { id: 'audio-trim', name: 'Audio Trimmer & Editor', description: 'Visualize waveform, trim, adjust gain, fade & reverse WAV', category: 'media', icon: 'AudioWaveform', accepts: ['audio'], load: loadMedia('AudioWorkbench') },
  { id: 'tone-gen', name: 'Tone & Wave Generator', description: 'Preview & export sine, square, sawtooth & triangle WAV', category: 'media', icon: 'Volume2', load: loadMedia('ToneGenerator') },
  { id: 'video-converter', name: 'Video Converter (FFmpeg)', description: 'Convert MP4, WebM, GIF or extract MP3/WAV locally', category: 'media', icon: 'Video', accepts: ['video', 'audio'], heavy: 'FFmpeg', keywords: ['compress', 'mp4', 'webm', 'gif', 'mp3'], featured: true, load: loadFfmpeg },
  { id: 'video-frames', name: 'Video Frame Extractor', description: 'Scrub any video & capture full-res PNG frames or ZIP', category: 'media', icon: 'Film', accepts: ['video'], load: loadMedia('VideoFrameExtractor') },
  { id: 'subtitle-tool', name: 'SRT / VTT Subtitle Tool', description: 'Convert formats, shift timing offset or strip timestamps', category: 'media', icon: 'Subtitles', accepts: ['subtitle', 'text'], load: loadMedia('SubtitleTool') },
  { id: 'aspect-ratio', name: 'Aspect Ratio Calculator', description: 'Simplify ratios & compute exact proportional resize dims', category: 'media', icon: 'Maximize', load: loadMedia('AspectRatioCalc') },
  { id: 'screen-recorder', name: 'Screen & Voice Recorder', description: 'Record screen or mic locally and save as WebM', category: 'media', icon: 'Mic', load: loadMediaMore('ScreenAudioRecorder') },
  { id: 'bpm-metronome', name: 'BPM Tapper & Metronome', description: 'Tap tempo to find BPM or practice with Web Audio click', category: 'media', icon: 'Volume2', load: loadMediaMore('BpmMetronomeTool') },

  // ── FILES & ARCHIVES ───────────────────────────────────
  { id: 'zip-creator', name: 'ZIP Creator', description: 'Bundle multiple files into a compressed .zip archive', category: 'files', icon: 'FolderArchive', accepts: ['any'], load: loadFiles('ZipCreator') },
  { id: 'zip-extractor', name: 'ZIP Inspector & Extractor', description: 'Browse & extract files from .zip / .docx / .epub archives', category: 'files', icon: 'FolderOpen', accepts: ['zip'], load: loadFiles('ZipExtractor') },
  { id: 'magic-bytes', name: 'Magic-Byte File Detector', description: 'Identify a file’s true binary format regardless of extension', category: 'files', icon: 'ScanSearch', accepts: ['any'], params: { mode: 'magic' }, load: loadFiles('HexAndMagicTool') },
  { id: 'hex-viewer', name: 'Windowed Hex Viewer', description: 'Inspect raw binary offset, hex & ASCII bytes smoothly', category: 'files', icon: 'Binary', accepts: ['any'], params: { mode: 'hex' }, load: loadFiles('HexAndMagicTool') },
  { id: 'file-checksum', name: 'File Checksum Verifier', description: 'Calculate local SHA-256 & MD5 hashes for any file', category: 'files', icon: 'CheckCircle2', accepts: ['any'], params: { mode: 'checksum' }, load: loadFiles('FileChecksumTool') },
  { id: 'duplicate-finder', name: 'Duplicate File Finder', description: 'Spot identical files across a batch by SHA-256 hash', category: 'files', icon: 'Copy', accepts: ['any'], params: { mode: 'dupes' }, load: loadFiles('FileChecksumTool') },
  { id: 'batch-rename', name: 'Batch File Renamer', description: 'Add prefixes, replace text, number & export renamed ZIP', category: 'files', icon: 'Edit3', accepts: ['any'], load: loadFiles('BatchRenamer') },
  { id: 'file-splitter', name: 'File Splitter & Joiner', description: 'Split large files into MB chunks (ZIP) or rejoin parts', category: 'files', icon: 'Scissors', accepts: ['any'], load: loadFileSplit },

  // ── CAREER & RESUME ────────────────────────────────────
  { id: 'ats-resume', name: 'ATS Resume Checker', description: 'Check resume formatting, metrics & keyword match vs JD', category: 'career', icon: 'FileCheck', accepts: ['text'], featured: true, load: loadCareer('AtsResumeChecker') },
  { id: 'bullet-scorer', name: 'Impact Bullet Scorer', description: 'Score resume bullets for action verbs, metrics & outcomes', category: 'career', icon: 'Target', load: loadCareer('ImpactBulletScorer') },
  { id: 'cover-letter-audit', name: 'Cover Letter Audit', description: 'Check word count, readability & cliché density locally', category: 'career', icon: 'AlignLeft', load: loadCareer('CoverLetterAudit') },

  // ── BUSINESS & SOCIAL ──────────────────────────────────
  { id: 'invoice-builder', name: 'Invoice Builder', description: 'Create clean itemized invoices & print/save as PDF', category: 'business', icon: 'Receipt', load: loadBiz('InvoiceBuilder') },
  { id: 'utm-builder', name: 'UTM Campaign Link Builder', description: 'Build clean trackable marketing URLs with zero typos', category: 'business', icon: 'Link', load: loadBiz('UtmBuilder') },
  { id: 'freelance-rate', name: 'Freelance Rate Calculator', description: 'Turn income goals & billable hours into hourly/day rates', category: 'business', icon: 'DollarSign', load: loadBizEx('FreelanceRateCalc') },
  { id: 'safe-zone', name: 'Reels / Shorts Safe-Zone', description: 'Preview 9:16 covers with IG, Shorts & TikTok UI guides', category: 'social', icon: 'Smartphone', accepts: ['image'], featured: true, load: loadBiz('SafeZonePreviewer') },
  { id: 'social-crop', name: 'Social Media Crop Pack', description: 'Auto-crop one photo into 5 IG, YT & OG sizes as ZIP', category: 'social', icon: 'Share2', accepts: ['image'], load: loadBiz('SocialCropPack') },
  { id: 'discord-emote', name: 'Discord Emote Optimizer', description: 'Resize & compress emotes under Discord’s 256 KB limit', category: 'social', icon: 'Smile', accepts: ['image'], params: { mode: 'discord' }, load: loadBiz('SocialCropPack') },
  { id: 'sticker-pack', name: 'LINE / TG / WA Sticker Maker', description: 'Batch resize, pad margins & export spec sticker ZIP packs', category: 'social', icon: 'Sparkles', accepts: ['image'], featured: true, load: loadImgPassport('StickerPackMaker') },
  { id: 'script-timer', name: 'Script Pacing Timer', description: 'Estimate spoken duration for Reels, YouTube & podcasts', category: 'social', icon: 'Mic', load: loadBiz('ScriptTimer') },
  { id: 'social-char-counter', name: 'Social Limit Counter', description: 'Check live X, Instagram, YouTube, LinkedIn & TikTok limits', category: 'social', icon: 'AlignLeft', load: loadBizEx('SocialCharCounter') },
  { id: 'thread-splitter', name: 'Social Thread Splitter', description: 'Break long text into numbered 280-char X / Threads posts', category: 'social', icon: 'AlignLeft', load: loadFinal('ThreadSplitter') },
  { id: 'yt-thumbnail', name: 'YouTube Thumbnail Downloader', description: 'Preview & download MaxRes, SD & HQ thumbnails from any YT URL', category: 'social', icon: 'Image', featured: true, load: loadSocialMore('YouTubeThumbnailTool') },
  { id: 'yt-timestamp', name: 'YouTube Timestamp & Chapters', description: 'Generate ?t= deep links & format 0:00 description chapters', category: 'social', icon: 'Clock', load: loadSocialMore('YouTubeTimestampTool') },
  { id: 'yt-embed', name: 'YouTube Embed Code Generator', description: 'Build responsive privacy-enhanced youtube-nocookie iframes', category: 'social', icon: 'Code2', load: loadSocialMore('YouTubeEmbedGen') },
  { id: 'ig-grid-splitter', name: 'Instagram 3×3 Grid Splitter', description: 'Slice one photo into seamless 3×1/3×2/3×3 IG grid tiles ZIP', category: 'social', icon: 'LayoutGrid', accepts: ['image'], load: loadSocialMore('InstagramGridSplitter') },
  { id: 'social-quote-card', name: 'Social Quote Card Maker', description: 'Turn quotes or short posts into styled 1200×675 PNG cards', category: 'social', icon: 'TextQuote', load: loadSocialMore('SocialQuoteCard') },
  { id: 'hashtag-cleaner', name: 'Hashtag Cleaner & Formatter', description: 'Deduplicate, normalize & count #hashtags for IG/TikTok/YT', category: 'social', icon: 'Hash', load: loadSocialMore('HashtagCleaner') }
];

const CORE_IDS = new Set(CORE_TOOLS.map((t) => t.id));
export const TOOLS: ToolDef[] = [
  ...CORE_TOOLS,
  ...PERMUTATION_TOOLS.filter((t) => !CORE_IDS.has(t.id))
];

export const TOOL_MAP = new Map(TOOLS.map((t) => [t.id, t]));
