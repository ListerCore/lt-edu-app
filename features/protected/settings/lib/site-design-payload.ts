import type { SiteColorTokens, SiteDesign, SiteDesignTokens, SiteSpacingTokens, SiteSurfaceTokens, SiteTypographyTokens } from '@/lib/api/grpc/gen/ltedu/institution/v1/institution';
import type { SiteDesignChoice } from '@/lib/types';

// Every field of each token group as an empty string: the generated client writes every string it is given, so an
// undefined one would break the encoder. Typed as the gRPC messages, so a new proto field fails the build here
const COLORS: SiteColorTokens = { secondary: '', background: '', surface: '', textPrimary: '', textSecondary: '', border: '', success: '', warning: '', error: '', heroText: '' };
const TYPOGRAPHY: SiteTypographyTokens = { fontFamily: '', headingScale: '', bodyScale: '', headingWeight: '', lineHeight: '', letterSpacing: '', textAlign: '' };
const SPACING: SiteSpacingTokens = { paddingScale: '', marginScale: '', gapScale: '', sectionSpacing: '', containerWidth: '', containerPadding: '' };
const SURFACE: SiteSurfaceTokens = { shadow: '', gridDensity: '', zIndexStrategy: '', transitionStyle: '', animationDuration: '' };

// A group filled with '' where the form left a field undefined; a missing group stays missing
const fill = <T extends object>(base: T, part: object | undefined): T | undefined =>
  part ? ({ ...base, ...Object.fromEntries(Object.entries(part).filter(([, v]) => v !== undefined)) } as T) : undefined;

// The design as SaveSite expects it: optional strings and token groups filled so the encoder never sees undefined
export const siteDesignPayloadOf = (d: SiteDesignChoice): SiteDesign => {
  const tokens: SiteDesignTokens | undefined = d.tokens
    ? { colors: fill(COLORS, d.tokens.colors), typography: fill(TYPOGRAPHY, d.tokens.typography), spacing: fill(SPACING, d.tokens.spacing), surface: fill(SURFACE, d.tokens.surface) }
    : undefined;
  return { ...d, customizationLevel: d.customizationLevel ?? '', tokens };
};
