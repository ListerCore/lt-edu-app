import type { CSSProperties, JSX } from 'react';
import { Play } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import { paletteSwatch, resolveGradientDefaults } from '@/lib/gradient-text';
import { parseHighlightedText } from '@/lib/highlight-text';
import { sectionLabel } from '@/lib/site-sections';
import { cn } from '@/lib/utils';
import { visibleBlocksOf } from '../lib/site-template-look';
import type { SiteTemplateValues } from '../types';

const HEX = /^#[0-9a-f]{6}$/i;
const colorOr = (value: string | undefined, fallback: string): string => (value && HEX.test(value.trim()) ? value.trim() : fallback);

// The cover title as the site shows it: $$marks$$ in their gradient, *asterisks* in the accent color (none of them when
// the whole title is a gradient, like the real cover), the rest plain
const ThumbTitle = ({ look, accent, full }: { look: SiteTemplateValues; accent: string; full: boolean }): JSX.Element => {
  const defaults = resolveGradientDefaults(look.design.gradientMarks);
  const runs = parseHighlightedText(look.heroTitle || 'Título de la portada');
  return (
    <>
      {runs.map((run, i) =>
        run.gradient ? (
          <span key={i} className="bg-clip-text text-transparent" style={{ backgroundImage: paletteSwatch(run.gradient.palette ?? defaults.palette, look.design.gradientMarks) }}>
            {run.text}
          </span>
        ) : run.marked && !full ? (
          <span key={i} style={{ color: accent }}>
            {run.text}
          </span>
        ) : (
          <span key={i}>{run.text}</span>
        ),
      )}
    </>
  );
};

// A small drawing of a site design (a template, or the form being edited): announcement bar, header, the cover in its
// layout with the real title and colors, and the home blocks that show, in order. Decorative: the card names it
export const SiteTemplateThumbnail = ({ look, type, size = 'md', className }: { look: SiteTemplateValues; type: InstitutionType; size?: 'md' | 'lg'; className?: string }): JSX.Element => {
  const primary = colorOr(look.primaryColor, '#1d4ed8');
  const accent = colorOr(look.accentColor, '#f59e0b');
  const page = colorOr(look.design.tokens?.colors?.background, '#ffffff');
  const layout = look.hero.layout;
  const split = look.design.variants.hero === 'split_showcase';
  const fullGradient = split && layout.titleGradient === 'full';
  const vertical = split && (layout.mediaPosition === 'top' || layout.mediaPosition === 'bottom');
  const mediaFirst = split && (layout.mediaPosition === 'left' || layout.mediaPosition === 'top');
  const hasVideo = look.hero.slides.some((s) => s.kind !== 'image');
  const blocks = visibleBlocksOf(look);
  const notices = look.design.announcementBar.enabled && look.design.announcementBar.items.length > 0;
  const lg = size === 'lg';
  const onCover = !split;
  const ink = onCover ? '#ffffff' : '#0f172a';
  const centered = layout.align === 'center' || (!split && layout.align !== 'left');

  const titleStyle: CSSProperties = fullGradient ? { backgroundImage: `linear-gradient(90deg, ${primary}, ${accent})`, WebkitBackgroundClip: 'text', color: 'transparent' } : { color: ink };

  const text = (
    <div className={cn('flex min-w-0 flex-1 flex-col justify-center gap-[0.35em]', centered && 'items-center text-center')}>
      {!layout.hideBadge && look.heroBadge && (
        <span className="max-w-full truncate rounded-full px-[0.6em] py-[0.15em] text-[0.7em] font-semibold" style={{ backgroundColor: `${accent}33`, color: onCover ? '#fff' : accent }}>
          {look.heroBadge}
        </span>
      )}
      <p className="line-clamp-3 text-[1.25em] leading-[1.15] font-extrabold" style={titleStyle}>
        <ThumbTitle look={look} accent={accent} full={fullGradient} />
      </p>
      {!layout.hideSubtitle && (
        <span className="flex w-full flex-col gap-[0.2em]" aria-hidden="true">
          <span className={cn('h-[0.35em] w-[85%] rounded-full', centered && 'self-center')} style={{ backgroundColor: onCover ? '#ffffff66' : '#94a3b866' }} />
          <span className={cn('h-[0.35em] w-[60%] rounded-full', centered && 'self-center')} style={{ backgroundColor: onCover ? '#ffffff4d' : '#94a3b84d' }} />
        </span>
      )}
      <span className="flex gap-[0.3em]">
        {!layout.hidePrimaryCta && <span className="h-[1.3em] w-[4.2em] rounded-full shadow-sm" style={{ backgroundColor: onCover ? accent : primary }} />}
        {!look.hero.secondaryCta.hide && <span className="h-[1.3em] w-[3.4em] rounded-full border" style={{ borderColor: onCover ? '#ffffffaa' : primary }} />}
      </span>
      {!layout.hideHighlights && look.highlights.length > 0 && (
        <span className="flex flex-wrap gap-[0.25em]">
          {look.highlights.slice(0, 3).map((h, i) => (
            <span key={i} className="max-w-[6em] truncate rounded-[0.3em] px-[0.4em] py-[0.1em] text-[0.55em] font-medium" style={{ backgroundColor: onCover ? '#ffffff26' : `${primary}14`, color: onCover ? '#fff' : primary }}>
              {h.title}
            </span>
          ))}
        </span>
      )}
    </div>
  );

  const media = split && (
    <div className={cn('relative flex shrink-0 items-center justify-center overflow-hidden rounded-[0.5em] shadow-sm', vertical ? 'h-[38%] w-full' : 'h-[80%] w-[42%] self-center')} style={{ backgroundImage: `linear-gradient(135deg, ${primary}, ${accent})` }}>
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,#ffffff55,transparent_55%)]" />
      {hasVideo && (
        <span className="relative flex size-[2em] items-center justify-center rounded-full bg-white/85" style={{ color: primary }}>
          <MorphIcon icon={Play} size={lg ? 14 : 9} />
        </span>
      )}
    </div>
  );

  return (
    <div aria-hidden="true" className={cn('relative flex aspect-[16/10] w-full flex-col overflow-hidden rounded-lg border border-border shadow-sm select-none', lg ? 'text-[11px]' : 'text-[7px]', className)} style={{ backgroundColor: page }}>
      {notices && <div className="h-[0.9em] shrink-0" style={{ backgroundImage: `linear-gradient(90deg, ${primary}, ${accent})` }} />}
      <div className="flex h-[2.2em] shrink-0 items-center gap-[0.5em] border-b border-black/5 bg-white/90 px-[0.8em]">
        <span className="size-[1em] rounded-full" style={{ backgroundColor: primary }} />
        <span className="h-[0.4em] w-[3em] rounded-full bg-slate-300" />
        <span className="ml-auto flex gap-[0.4em]">
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-[0.35em] w-[2em] rounded-full bg-slate-200" />
          ))}
        </span>
        <span className="h-[1.1em] w-[3em] rounded-full" style={{ backgroundColor: primary }} />
      </div>

      <div
        className={cn('flex h-[58%] shrink-0 gap-[0.8em] px-[1.2em] py-[0.9em]', vertical ? 'flex-col' : 'flex-row', mediaFirst && (vertical ? 'flex-col-reverse' : 'flex-row-reverse'))}
        style={onCover ? { backgroundImage: `linear-gradient(135deg, ${primary}f2, ${primary}b3 55%, ${accent}cc)` } : { backgroundColor: page }}
      >
        {text}
        {media}
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-[0.4em] overflow-hidden px-[1.2em] py-[0.7em]">
        {blocks.length === 0 ? (
          <span className="m-auto text-[0.7em] text-slate-400">Sin bloques visibles</span>
        ) : (
          blocks.slice(0, 3).map((k) => (
            <div key={k} className="flex items-center gap-[0.5em]">
              <span className="w-[7.5em] shrink-0 truncate text-[0.65em] font-semibold" style={{ color: k === 'cta' ? accent : primary }}>
                {sectionLabel(k, type)}
              </span>
              <span className="flex flex-1 gap-[0.3em]">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-[1.3em] flex-1 rounded-[0.3em] border-t-2 bg-slate-100" style={{ borderTopColor: i === 0 ? accent : `${primary}55` }} />
                ))}
              </span>
            </div>
          ))
        )}
        {blocks.length > 3 && <span className="text-[0.6em] text-slate-400">+{blocks.length - 3} bloques más</span>}
      </div>
    </div>
  );
};
