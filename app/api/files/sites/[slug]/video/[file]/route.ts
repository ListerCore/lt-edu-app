import { apiBaseUrl } from '@/lib/api/server';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Random hex plus .mp4 (lt-edu-api: service/institution_site_video.go)
const FILE = /^[0-9a-f]{32}\.mp4$/;
const RANGE = /^bytes=(\d*)-(\d*)$/;

// First and last byte a Range header asks for; null when it cannot be satisfied
const parseRange = (header: string, size: number): { start: number; end: number } | null => {
  const match = RANGE.exec(header);
  if (!match || (!match[1] && !match[2])) return null;
  // "-500" means the last 500 bytes
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start <= end && start < size ? { start, end } : null;
};

// Cover video of an institution's public site, relayed from lt-edu-api (internal). Safari only plays a video whose
// server answers byte ranges; the file is small (6 MB at most), so it is read whole and cut here
export const GET = async (request: Request, { params }: RouteContext<'/api/files/sites/[slug]/video/[file]'>): Promise<Response> => {
  const { slug, file } = await params;
  const base = apiBaseUrl();
  if (!base || !SLUG.test(slug) || !FILE.test(file)) return new Response(null, { status: 404 });

  let data: ArrayBuffer;
  try {
    const upstream = await fetch(`${base}/api/v1/sites/${slug}/video/${file}`, { cache: 'no-store', signal: AbortSignal.timeout(30_000) });
    // An old or unknown name is a plain 404, never cached
    if (!upstream.ok) return new Response(null, { status: upstream.status === 503 ? 503 : 404, headers: { 'cache-control': 'no-store' } });
    data = await upstream.arrayBuffer();
  } catch {
    return new Response(null, { status: 502 });
  }

  const headers = new Headers({ 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' });
  const asked = request.headers.get('range');
  if (!asked) {
    headers.set('content-length', String(data.byteLength));
    return new Response(data, { status: 200, headers });
  }
  const range = parseRange(asked, data.byteLength);
  if (!range) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${data.byteLength}` } });
  headers.set('content-range', `bytes ${range.start}-${range.end}/${data.byteLength}`);
  headers.set('content-length', String(range.end - range.start + 1));
  return new Response(data.slice(range.start, range.end + 1), { status: 206, headers });
};
