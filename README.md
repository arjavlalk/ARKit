# ARKit — Local Browser Toolbox

A fast, privacy-first, all-in-one browser utility suite modeled after the JellyKit workflow. Every file, image, PDF, audio clip, video frame, dataset, and text tool executes **100% locally in your browser** with zero uploads, zero logins, and zero ads.

## Features
- **Universal Smart Drop Zone** — inspects file extensions and binary magic bytes locally, then jumps straight into matching tools with the file pre-loaded.
- **`Cmd/Ctrl + K` Command Palette** — fuzzy keyboard search across all 212 tools.
- **13 Complete Categories** — Images, PDF & Documents, Data & Spreadsheets, Developer & Code, Text & Writing, Design & CSS, Career & Resume, Files & Archives, Utilities & Calculators, Business & Finance, Social & Creator, Security & Privacy, and Media (Audio & Video).
- **On-Demand Heavy Engines** — iPhone `.heic` decoder (`heic2any`), full video converter/compressor (`@ffmpeg/ffmpeg`), and AI background remover (`@imgly/background-removal`) only load when a user opens those specific tools.
- **Pipeline Studio** — chain multiple image or text processing steps in one pass.
- **Offline PWA & 22 Languages** — installable via service worker with 22-language UI switcher.

## Run Locally
```bash
npm install
npm run dev
```

## Build & Deploy ($0/month)
```bash
npm run build
```
Deploy the `dist/` folder directly to **Cloudflare Pages** or **Vercel**, then attach your personal domain.
