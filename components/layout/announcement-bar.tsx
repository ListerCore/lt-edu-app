'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type JSX } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Flame,
  GraduationCap,
  Info,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Tag,
  X,
} from 'lucide';
import type { IconInput } from 'morphicons/react';
import { usePathname } from 'next/navigation';
import { useSite } from '@/components/providers/site';
import { Highlighted } from '@/components/ui/highlighted';
import { MorphIcon } from '@/components/ui/morph-icon';
import { useSession } from '@/features/auth/hooks/use-session';
import { formatCountdown, recordDismissal, resolveAnnouncementPalette, selectActiveAnnouncement } from '@/lib/announcement-bar';
import type { SiteAnnouncementCta, SiteAnnouncementIcon } from '@/lib/types';
import { cn } from '@/lib/utils';
import type { AnnouncementBarViewProps, PublicAnnouncementShellProps } from './types';

const ICONS: Record<SiteAnnouncementIcon, IconInput> = {
  megaphone: Megaphone,
  sparkles: Sparkles,
  bell: Bell,
  clock: Clock,
  tag: Tag,
  info: Info,
  check: CheckCircle2,
  alert: AlertTriangle,
  flame: Flame,
  calendar: CalendarDays,
  graduation: GraduationCap,
  shield: ShieldCheck,
};

const emptySubscribe = (): (() => void) => () => undefined;

const subscribeMobile = (listener: () => void): (() => void) => {
  const mq = window.matchMedia('(max-width: 639px)');
  mq.addEventListener('change', listener);
  return () => mq.removeEventListener('change', listener);
};

const readMobile = (): boolean => window.matchMedia('(max-width: 639px)').matches;
const readUtmCampaign = (): string => new URLSearchParams(window.location.search).get('utm_campaign') ?? '';

const CtaElement = ({ cta, fgHex, bgHex, compact }: { cta: SiteAnnouncementCta; fgHex: string; bgHex: string; compact?: boolean }): JSX.Element => {
  const isExternal = cta.href.startsWith('https://');
  const styleClass =
    cta.style === 'link'
      ? 'inline-flex shrink-0 items-center gap-1 text-xs font-semibold underline-offset-4 hover:underline'
      : cta.style === 'outline'
        ? 'inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-current/45 px-3 text-xs font-semibold transition-colors hover:bg-white/10'
        : 'inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-3 text-xs font-semibold shadow-xs transition-opacity hover:opacity-90';
  const inlineStyle: CSSProperties | undefined = cta.style === 'pill' ? { backgroundColor: fgHex, color: bgHex } : undefined;
  const label = (
    <>
      <span>{cta.label}</span>
      <MorphIcon icon={cta.style === 'link' ? ArrowRight : ArrowRight} size={compact ? 12 : 13} />
    </>
  );

  if (isExternal) {
    return (
      <a href={cta.href} target={cta.openInNewTab ? '_blank' : undefined} rel={cta.openInNewTab ? 'noopener noreferrer' : undefined} className={styleClass} style={inlineStyle}>
        {label}
      </a>
    );
  }
  return (
    <Link href={cta.href} target={cta.openInNewTab ? '_blank' : undefined} rel={cta.openInNewTab ? 'noopener noreferrer' : undefined} className={styleClass} style={inlineStyle}>
      {label}
    </Link>
  );
};

// Pure visual renderer shared by the public site shell and the admin panel live preview
export const AnnouncementBarView = ({
  item,
  content,
  brandPrimary = '',
  brandAccent = '',
  isDark = false,
  isMobile = false,
  nowMs,
  countdownTargetMs,
  expired = false,
  onDismiss,
  preview = false,
}: AnnouncementBarViewProps): JSX.Element => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [copied, setCopied] = useState(false);

  const slides = item.kind === 'carousel' ? content.slides : [];
  const activeSlide = slides.length > 0 ? slides[slideIndex % slides.length] : null;
  const activeText = activeSlide ? (isMobile ? activeSlide.mobileText : activeSlide.text) : isMobile ? content.mobileText : content.text;
  const activeCta = activeSlide ? activeSlide.cta : content.cta;
  const palette = resolveAnnouncementPalette(item, brandPrimary, brandAccent, isDark);

  // Rotate carousel slides automatically unless hovered, focused, or fewer than 2 slides
  useEffect(() => {
    if (item.kind !== 'carousel' || slides.length < 2 || paused) return;
    const ms = Math.min(15, Math.max(4, item.rotationSeconds || 5)) * 1000;
    const timer = window.setInterval(() => {
      setSlideIndex((i) => (i + 1) % slides.length);
    }, ms);
    return () => window.clearInterval(timer);
  }, [item.kind, item.rotationSeconds, paused, slides.length]);

  const handleCopyCoupon = (): void => {
    const code = item.couponCode.trim();
    if (!code) return;
    const done = (): void => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    };
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(code).then(done).catch(() => {
        done();
      });
      return;
    }
    try {
      const el = document.createElement('textarea');
      el.value = code;
      el.setAttribute('readonly', '');
      el.style.position = 'absolute';
      el.style.left = '-9999px';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    } catch {
      // Ignore fallback failures
    }
    done();
  };

  const countdown = item.kind === 'countdown' && countdownTargetMs !== null && !expired ? formatCountdown(countdownTargetMs - nowMs) : null;
  const progressPct = item.kind === 'progress' && item.progress.target > 0 ? Math.min(100, Math.max(0, Math.round((item.progress.current / item.progress.target) * 100))) : 0;
  const iconComp = item.icon ? ICONS[item.icon] : null;

  // On mobile (< 640px), allow full-bar link ONLY when no competing interactive button exists (no nested interactive tags)
  const allowWholeBarTap = isMobile && Boolean(activeCta) && !item.dismissible && item.kind !== 'coupon' && item.kind !== 'carousel';

  const body = (
    <div
      className={cn(
        'mx-auto flex min-h-10 max-w-360 items-center gap-2.5 px-3 py-1.5 text-xs sm:min-h-11 sm:px-6 md:px-12 xl:px-16',
        item.alignment === 'split' ? 'justify-between' : 'justify-center',
      )}
    >
      <div className={cn('flex min-w-0 items-center gap-2', item.alignment === 'split' ? 'flex-1' : 'justify-center')}>
        {item.kind === 'carousel' && slides.length >= 2 && (
          <button
            type="button"
            aria-label="Anuncio anterior"
            onClick={(): void => setSlideIndex((i) => (i - 1 + slides.length) % slides.length)}
            className="flex size-7 shrink-0 items-center justify-center rounded-md hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-current focus-visible:outline-none"
          >
            <MorphIcon icon={ChevronLeft} size={14} />
          </button>
        )}

        {content.badge && (
          <span className="inline-flex shrink-0 items-center rounded-full bg-white/18 px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase">
            <Highlighted text={content.badge} variant="inverted" />
          </span>
        )}

        {iconComp && (
          <span aria-hidden="true" className={cn('shrink-0', content.badge && 'hidden sm:inline-flex')}>
            <MorphIcon icon={iconComp} size={15} />
          </span>
        )}

        {item.kind === 'marquee' ? (
          <div className="min-w-0 flex-1 overflow-hidden">
            <p className={cn('inline-block whitespace-nowrap font-medium', !paused && 'animate-[announcement-marquee_18s_linear_infinite] motion-reduce:animate-none')}>
              <Highlighted text={activeText} variant="inverted" />
            </p>
          </div>
        ) : (
          <p className="line-clamp-2 min-w-0 text-xs leading-4.5 font-medium sm:line-clamp-1 sm:text-[13px]">
            {/* *Marked* words keep the bar's text color, bold and underlined: the bar's own colors are the brand's */}
            <Highlighted text={activeText} variant="inverted" />
          </p>
        )}

        {countdown && !countdown.expired && (
          <span className="inline-flex shrink-0 items-center rounded-md bg-black/20 px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums">
            {countdown.formatted}
          </span>
        )}

        {item.kind === 'coupon' && item.couponCode.trim() && (
          <button
            type="button"
            onClick={handleCopyCoupon}
            aria-label={`Copiar código ${item.couponCode}`}
            className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-dashed border-current/55 bg-white/12 px-2.5 font-mono text-[11px] font-bold tracking-wider transition-colors hover:bg-white/22 focus-visible:ring-2 focus-visible:ring-current focus-visible:outline-none"
          >
            <MorphIcon icon={copied ? Check : Copy} size={12} />
            <span>{copied ? '¡Copiado!' : item.couponCode}</span>
          </button>
        )}

        {item.kind === 'progress' && item.progress.target > 0 && (
          <div className="hidden shrink-0 items-center gap-2 sm:flex" aria-label={`Progreso: ${item.progress.current} de ${item.progress.target} ${item.progress.unit}`}>
            <span className="h-1.5 w-20 overflow-hidden rounded-full bg-white/25">
              <span className="block h-full rounded-full bg-current transition-all" style={{ width: `${progressPct}%` }} />
            </span>
            <span className="text-[11px] font-semibold tabular-nums">
              {item.progress.current}/{item.progress.target} {item.progress.unit}
            </span>
          </div>
        )}

        {item.kind === 'carousel' && slides.length >= 2 && (
          <button
            type="button"
            aria-label="Siguiente anuncio"
            onClick={(): void => setSlideIndex((i) => (i + 1) % slides.length)}
            className="flex size-7 shrink-0 items-center justify-center rounded-md hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-current focus-visible:outline-none"
          >
            <MorphIcon icon={ChevronRight} size={14} />
          </button>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {activeCta && !allowWholeBarTap && <CtaElement cta={activeCta} fgHex={palette.fgHex} bgHex={palette.bgHex} compact={isMobile} />}
        {activeCta && allowWholeBarTap && <MorphIcon icon={ArrowRight} size={14} />}
        {item.dismissible && (
          <button
            type="button"
            aria-label="Cerrar anuncio"
            onClick={onDismiss}
            className="flex size-8 min-h-8 min-w-8 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-white/18 focus-visible:ring-2 focus-visible:ring-current focus-visible:outline-none"
          >
            <MorphIcon icon={X} size={15} />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div
      role={item.kind === 'status' ? 'status' : 'region'}
      aria-live={item.kind === 'status' ? 'polite' : undefined}
      aria-label="Barra de anuncios"
      onMouseEnter={(): void => setPaused(true)}
      onMouseLeave={(): void => setPaused(false)}
      onFocusCapture={(): void => setPaused(true)}
      onBlurCapture={(): void => setPaused(false)}
      className={cn('w-full border-b border-black/10 transition-opacity duration-200 motion-reduce:transition-none', preview && 'rounded-xl border shadow-xs')}
      style={{ background: palette.backgroundCss, color: palette.fgHex }}
    >
      {allowWholeBarTap && activeCta ? (
        activeCta.href.startsWith('https://') ? (
          <a href={activeCta.href} target={activeCta.openInNewTab ? '_blank' : undefined} rel={activeCta.openInNewTab ? 'noopener noreferrer' : undefined} className="block w-full">
            {body}
          </a>
        ) : (
          <Link href={activeCta.href} className="block w-full">
            {body}
          </Link>
        )
      ) : (
        body
      )}
    </div>
  );
};

// Coordinates public Announcement Bar visibility, height CSS custom property (--announcement-height),
// Navbar offset, -mt-16 cover hero compatibility, and floating WhatsApp clearance
export const PublicAnnouncementShellClient = ({ institutionSlug, latestNews, navbar, children }: PublicAnnouncementShellProps): JSX.Element => {
  const site = useSite();
  const pathname = usePathname() || '/';
  const signedIn = useSession();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const isMobile = useSyncExternalStore(subscribeMobile, readMobile, () => false);
  const utmCampaign = useSyncExternalStore(emptySubscribe, readUtmCampaign, () => '');
  // No clock read on the server: Date.now() during the prerender blocks it (cacheComponents), and nowMs is only used
  // once mounted, when the browser's initializer has already set the real time
  const [nowMs, setNowMs] = useState<number>(() => (typeof window === 'undefined' ? 0 : Date.now()));
  const [, setDismissTick] = useState(0);
  const [barHeight, setBarHeight] = useState(0);
  const barWrapperRef = useRef<HTMLDivElement>(null);

  const bar = site.brand?.design.announcementBar;
  const hasDynamicTime = Boolean(bar?.enabled && bar.items.some((it) => it.status !== 'inactive' && (it.kind === 'countdown' || it.status === 'scheduled' || Boolean(it.startAt) || Boolean(it.endAt))));
  const hasCountdown = Boolean(bar?.enabled && bar.items.some((it) => it.status !== 'inactive' && it.kind === 'countdown'));

  useEffect(() => {
    if (!hasDynamicTime) return;
    const timer = window.setInterval(() => setNowMs(Date.now()), hasCountdown ? 1000 : 30000);
    return () => window.clearInterval(timer);
  }, [hasDynamicTime, hasCountdown]);

  const active = mounted
    ? selectActiveAnnouncement(bar, {
        site,
        scopeSlug: institutionSlug,
        latestNews,
        pathname,
        nowMs,
        isMobile,
        signedIn,
        utmCampaign,
        persistentStorage: window.localStorage,
        sessionStorage: window.sessionStorage,
      })
    : null;

  const position = active ? (active.item.kind === 'floating_bottom' ? 'bottom' : active.item.position) : null;
  const affectsTopLayout = position === 'above_header' || position === 'below_header';

  useEffect(() => {
    const el = barWrapperRef.current;
    if (!el || !affectsTopLayout) return;
    const update = (): void => setBarHeight(Math.round(el.getBoundingClientRect().height));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [affectsTopLayout, active?.item.id, active?.content.text]);

  const effectiveHeight = affectsTopLayout ? barHeight : 0;
  const aboveStickyHeight = position === 'above_header' && active?.item.scrollBehavior === 'sticky' ? effectiveHeight : 0;

  const handleDismiss = (): void => {
    if (!active) return;
    recordDismissal(institutionSlug, active.item.id, active.item.dismissDuration, Date.now(), window.localStorage, window.sessionStorage);
    setDismissTick((n) => n + 1);
  };

  const renderBar = (posClass: string): JSX.Element | null => {
    if (!active) return null;
    return (
      <div ref={barWrapperRef} className={posClass}>
        <AnnouncementBarView
          item={active.item}
          content={active.content}
          brandPrimary={site.brand?.primaryColor}
          brandAccent={site.brand?.accentColor}
          isMobile={isMobile}
          nowMs={nowMs}
          countdownTargetMs={active.countdownTargetMs}
          expired={active.expired}
          onDismiss={handleDismiss}
        />
      </div>
    );
  };

  // The WhatsApp button and the social dock (SiteWhatsApp) float bottom right: the bottom bar leaves them room
  const hasFloatingButtons = Boolean(site.whatsapp.number.trim()) || (site.brand?.social.length ?? 0) > 0;

  return (
    <div
      data-announcement-pos={position ?? 'none'}
      style={
        {
          '--announcement-height': `${effectiveHeight}px`,
          '--announcement-above-sticky': `${aboveStickyHeight}px`,
        } as CSSProperties
      }
      className="isolate flex min-h-screen flex-col"
    >
      {position === 'above_header' && renderBar(active?.item.scrollBehavior === 'sticky' ? 'sticky top-0 z-50' : 'relative z-50')}
      {navbar}
      {position === 'below_header' && renderBar(active?.item.scrollBehavior === 'sticky' ? 'sticky top-16 z-40' : 'relative z-40')}
      <main className="min-h-[calc(100svh-4rem)] flex-1">{children}</main>
      {position === 'bottom' &&
        active &&
        renderBar(
          cn(
            'fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 z-40 overflow-hidden rounded-xl shadow-lg',
            hasFloatingButtons ? 'right-20 md:right-24' : 'right-3 md:left-6 md:right-6',
          ),
        )}
    </div>
  );
};
