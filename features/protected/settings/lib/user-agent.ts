// Browser and device of a sign-in, read from its User-Agent for Configuración › Auditoría › Accesos. Coarse on
// purpose (no library): enough for dirección to tell "Chrome · Windows" from "Safari · iPhone"

const browsers: Array<[RegExp, string]> = [
  [/Edg(e|A|iOS)?\//, 'Edge'],
  [/OPR\/|Opera/, 'Opera'],
  [/SamsungBrowser\//, 'Samsung Internet'],
  [/Firefox\/|FxiOS\//, 'Firefox'],
  [/Chrome\/|CriOS\//, 'Chrome'],
  [/Safari\//, 'Safari'],
];

const devices: Array<[RegExp, string]> = [
  [/iPhone/, 'iPhone'],
  [/iPad/, 'iPad'],
  [/Android/, 'Android'],
  [/Windows/, 'Windows'],
  [/CrOS/, 'ChromeOS'],
  [/Mac OS X|Macintosh/, 'Mac'],
  [/Linux/, 'Linux'],
];

const first = (list: Array<[RegExp, string]>, ua: string): string => list.find(([pattern]) => pattern.test(ua))?.[1] ?? '';

export const describeUserAgent = (ua: string): string => {
  const browser = first(browsers, ua);
  const device = first(devices, ua);
  if (!browser && !device) return 'Navegador desconocido';
  return [browser || 'Navegador', device].filter(Boolean).join(' · ');
};
