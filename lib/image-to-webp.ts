// Browser-side image optimizer used before any panel upload: re-encodes the picture as WebP, keeping transparency
// and as much quality as the byte budget allows, so the API limits (400–600 KB) are met without the user resizing
// by hand. Runs only in the browser (canvas); the API still sniffs and checks every file

export interface OptimizeImageOptions {
  // Upper bound of the encoded file, usually the API limit with some margin
  maxBytes: number;
  // Longest side in px; bigger pictures are scaled down first (never up)
  maxDimension: number;
}

export interface OptimizedImage {
  file: File;
  originalBytes: number;
  width: number;
  height: number;
}

// Pictures the browser can decode and the optimizer accepts as input (HEIC/SVG/GIF are left out on purpose)
export const OPTIMIZABLE_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/bmp'];

// Quality ladder: high first, then lower only as far as needed to fit the budget
const QUALITIES = [0.92, 0.88, 0.84, 0.8, 0.75, 0.7];
// When even the lowest quality is too heavy, the picture shrinks by this factor and the ladder runs again
const SHRINK = 0.85;
const MIN_SIDE = 320;

// Decodes the file into a drawable bitmap, honoring the EXIF orientation of phone photos
const decode = async (file: File): Promise<ImageBitmap> => createImageBitmap(file, { imageOrientation: 'from-image' });

// Encodes the canvas; resolves null when the browser cannot produce the asked type
const encode = (canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> =>
  new Promise((resolve) => canvas.toBlob((blob) => resolve(blob && blob.type === type ? blob : null), type, quality));

// Draws the bitmap at the given size with high-quality smoothing; the canvas stays transparent so PNG logos keep alpha
const draw = (bitmap: ImageBitmap, width: number, height: number): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, width, height);
  return canvas;
};

// New file name with the extension of the encoded type
const renamed = (name: string, type: string): string => `${name.replace(/\.[^.]+$/, '') || 'imagen'}.${type === 'image/webp' ? 'webp' : type === 'image/png' ? 'png' : 'jpg'}`;

// Optimizes a picture into WebP within the budget. Falls back to JPEG (opaque pictures) or PNG when the browser
// cannot encode WebP (old Safari). Throws a Spanish message when the file is not an image or cannot fit at all
export const optimizeImageToWebp = async (file: File, { maxBytes, maxDimension }: OptimizeImageOptions): Promise<OptimizedImage> => {
  if (!OPTIMIZABLE_IMAGE_TYPES.includes(file.type)) throw new Error('El archivo debe ser una imagen JPG, PNG, WebP o AVIF.');

  let bitmap: ImageBitmap;
  try {
    bitmap = await decode(file);
  } catch {
    throw new Error('No pudimos leer la imagen. Prueba con otro archivo.');
  }

  try {
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    let width = Math.max(1, Math.round(bitmap.width * scale));
    let height = Math.max(1, Math.round(bitmap.height * scale));
    // JPEG has no alpha: only a safe fallback when the source was already opaque
    const fallbackType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';

    for (;;) {
      const canvas = draw(bitmap, width, height);
      for (const quality of QUALITIES) {
        const blob = (await encode(canvas, 'image/webp', quality)) ?? (await encode(canvas, fallbackType, quality));
        if (!blob) throw new Error('Tu navegador no pudo convertir la imagen.');
        if (blob.size <= maxBytes) {
          // A small original that is already lighter than the re-encode is kept as is (only when no resize happened)
          const keepOriginal = scale === 1 && width === bitmap.width && file.size <= blob.size && file.size <= maxBytes && file.type === 'image/webp';
          const out = keepOriginal ? file : new File([blob], renamed(file.name, blob.type), { type: blob.type, lastModified: Date.now() });
          return { file: out, originalBytes: file.size, width, height };
        }
        // PNG ignores quality: no point walking the ladder
        if (blob.type === 'image/png') break;
      }
      // Still too heavy at the lowest quality: shrink and try again, down to a readable minimum
      if (Math.max(width, height) * SHRINK < MIN_SIDE) throw new Error('La imagen es demasiado pesada incluso optimizada. Prueba con una más pequeña.');
      width = Math.max(1, Math.round(width * SHRINK));
      height = Math.max(1, Math.round(height * SHRINK));
    }
  } finally {
    bitmap.close();
  }
};

// Human size for toasts: "312 KB" or "2,4 MB"
export const formatBytes = (bytes: number): string => (bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`);
