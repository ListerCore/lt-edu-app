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

// Native encoder: resolves null when the browser cannot produce WebP (Safari silently hands back a PNG instead)
const encodeNative = (canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> =>
  new Promise((resolve) => canvas.toBlob((blob) => resolve(blob && blob.type === 'image/webp' ? blob : null), 'image/webp', quality));

// libwebp compiled to WASM, for browsers without a native WebP encoder. Loaded only when needed, so Chrome, Edge and
// Firefox never download it
const encodeWasm = async (canvas: HTMLCanvasElement, quality: number): Promise<Blob> => {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  const { default: encodeWebp } = await import('@jsquash/webp/encode');
  // Same scale as the canvas quality (0–1 → 0–100); alpha_quality stays at libwebp's lossless-looking default
  const buffer = await encodeWebp(ctx.getImageData(0, 0, canvas.width, canvas.height), { quality: Math.round(quality * 100) });
  return new Blob([buffer], { type: 'image/webp' });
};

// Whether the native encoder works, learned on the first try and remembered for the session
let nativeWebp: boolean | undefined;

// Always yields WebP: native when available, WASM otherwise
const encode = async (canvas: HTMLCanvasElement, quality: number): Promise<Blob> => {
  if (nativeWebp !== false) {
    const blob = await encodeNative(canvas, quality);
    nativeWebp = blob !== null;
    if (blob) return blob;
  }
  return encodeWasm(canvas, quality);
};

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

// New file name with the .webp extension
const renamed = (name: string): string => `${name.replace(/\.[^.]+$/, '') || 'imagen'}.webp`;

// Optimizes a picture into WebP within the budget, in every browser (Safari goes through the WASM encoder). Throws a
// Spanish message when the file is not an image or cannot fit at all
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
    for (;;) {
      const canvas = draw(bitmap, width, height);
      for (const quality of QUALITIES) {
        let blob: Blob;
        try {
          blob = await encode(canvas, quality);
        } catch {
          // The WASM encoder could not load (offline, blocked) or failed: never upload a non-WebP file instead
          throw new Error('Tu navegador no pudo convertir la imagen a WebP. Revisa tu conexión e inténtalo de nuevo.');
        }
        if (blob.size <= maxBytes) {
          // A small original that is already lighter than the re-encode is kept as is (only when no resize happened)
          const keepOriginal = scale === 1 && width === bitmap.width && file.size <= blob.size && file.size <= maxBytes && file.type === 'image/webp';
          const out = keepOriginal ? file : new File([blob], renamed(file.name), { type: 'image/webp', lastModified: Date.now() });
          return { file: out, originalBytes: file.size, width, height };
        }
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
