export function loadImageFile(file: File | Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode image in this browser.'));
    };
    img.src = url;
  });
}

export function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality = 0.85): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Failed to export image'))), mime, quality);
  });
}

// Pack a single or multi-size PNG into a valid ICO container
export async function buildIcoFromPngs(entries: Array<{ size: number; png: Blob }>): Promise<Blob> {
  const buffers = await Promise.all(entries.map(async (e) => ({ size: e.size, buf: new Uint8Array(await e.png.arrayBuffer()) })));
  const headerSize = 6 + buffers.length * 16;
  const totalSize = headerSize + buffers.reduce((s, b) => s + b.buf.byteLength, 0);
  const out = new Uint8Array(totalSize);
  const dv = new DataView(out.buffer);
  dv.setUint16(0, 0, true);
  dv.setUint16(2, 1, true); // ICO type
  dv.setUint16(4, buffers.length, true);

  let offset = headerSize;
  buffers.forEach((b, i) => {
    const p = 6 + i * 16;
    out[p] = b.size >= 256 ? 0 : b.size;
    out[p + 1] = b.size >= 256 ? 0 : b.size;
    out[p + 2] = 0;
    out[p + 3] = 0;
    dv.setUint16(p + 4, 1, true);
    dv.setUint16(p + 6, 32, true);
    dv.setUint32(p + 8, b.buf.byteLength, true);
    dv.setUint32(p + 12, offset, true);
    out.set(b.buf, offset);
    offset += b.buf.byteLength;
  });

  return new Blob([out], { type: 'image/x-icon' });
}

export function extractDominantPalette(img: HTMLImageElement, count = 6): string[] {
  const canvas = document.createElement('canvas');
  const max = 80;
  const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const buckets = new Map<string, { r: number; g: number; b: number; n: number }>();

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const rq = Math.round(data[i] / 24) * 24;
    const gq = Math.round(data[i + 1] / 24) * 24;
    const bq = Math.round(data[i + 2] / 24) * 24;
    const key = `${rq},${gq},${bq}`;
    const entry = buckets.get(key) || { r: 0, g: 0, b: 0, n: 0 };
    entry.r += data[i];
    entry.g += data[i + 1];
    entry.b += data[i + 2];
    entry.n += 1;
    buckets.set(key, entry);
  }

  return Array.from(buckets.values())
    .sort((a, b) => b.n - a.n)
    .slice(0, count)
    .map((c) => {
      const toHex = (v: number) => Math.min(255, Math.round(v / c.n)).toString(16).padStart(2, '0');
      return `#${toHex(c.r)}${toHex(c.g)}${toHex(c.b)}`;
    });
}
