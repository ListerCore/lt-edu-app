import { apiBaseUrl } from '@/lib/api/server';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Uploaded block images: random hex plus the image extension (lt-edu-api: service/institution_site_section_images.go)
const FILE = /^[0-9a-f]{32}\.(jpg|png|webp)$/;
// Headers of lt-edu-api's answer that travel to the browser
const PASSED = ['content-type', 'content-length', 'cache-control', 'x-content-type-options'];

// Uploaded image of a home block or card. lt-edu-api is internal, so the site relays it; it is public and its
// name never repeats, so the API's long cache header travels along
export const GET = async (_request: Request, { params }: RouteContext<'/api/files/sites/[slug]/media/[file]'>): Promise<Response> => {
  const { slug, file } = await params;
  const base = apiBaseUrl();
  if (!base || !SLUG.test(slug) || !FILE.test(file)) return new Response(null, { status: 404 });

  let upstream: Response;
  try {
    upstream = await fetch(`${base}/api/v1/sites/${slug}/media/${file}`, { cache: 'no-store', signal: AbortSignal.timeout(30_000) });
  } catch {
    return new Response(null, { status: 502 });
  }
  // An old or unknown name is a plain 404, never cached
  if (!upstream.ok || !upstream.body) return new Response(null, { status: upstream.status === 503 ? 503 : 404, headers: { 'cache-control': 'no-store' } });

  const headers = new Headers();
  for (const name of PASSED) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(upstream.body, { status: 200, headers });
};
