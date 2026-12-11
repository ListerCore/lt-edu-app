import type { ReactNode } from 'react';
import type { IconInput } from 'morphicons/react';
import type { AuditEvent, Authorization, Member, PlatformSheet, Site, SiteTemplate } from '@/lib/api/grpc/gen/ltedu/institution/v1/institution';
import type { AcademicResult, FormState, Level, RemoteState } from '@/features/protected/academic/types';
import type { SiteDesignChoice, SiteHeroContent, SiteHighlight, SiteSectionsContent } from '@/lib/types';
import type { SitePopupStyleChoice } from '@/lib/site-popup';
import type { PreviewFocus } from '@/lib/site-preview';
import type { Announcement, UseGetAnnouncementsResult } from '@/features/protected/announcements/types';

export type { AcademicResult, AuditEvent, Authorization, FormState, Member, PlatformSheet, RemoteState, Site, SiteTemplate };

// ---------- institution file ----------

export interface InstitutionFileData {
  // Owner id of the platform sheet's attachments (one sheet per institution)
  institutionId: string;
  institutionName: string;
  // ebr | eba | ebe | cepre | institute
  institutionKind: string;
  authorizations: Authorization[];
  platform: PlatformSheet;
  canManageAuthorizations: boolean;
  canEditPlatform: boolean;
}

// What the Institución page shows: the file plus the cycles an authorization can name (CEBA only)
export interface InstitutionPageState extends RemoteState<InstitutionFileData> {
  levels: Level[];
  isEba: boolean;
  // Authorizations in force first, then the rest
  inForce: Authorization[];
  expired: Authorization[];
}

export interface AuthorizationValues {
  kind: string;
  levelId: string;
  attentionMode: string;
  resolution: string;
  issuedBy: string;
  issuedOn: string;
  expiresOn: string;
  fileNumber: string;
  notes: string;
}

export interface AuthorizationPayload extends AuthorizationValues {
  id: string;
}

export interface UseAuthorizationFormParams {
  authorization: Authorization | null;
  onSaved: () => void;
}

export interface UseDeleteAuthorizationResult {
  remove: (id: string) => void;
  deletingId: string | null;
}

export interface PlatformSheetValues {
  platformName: string;
  url: string;
  technology: string;
  administrator: string;
  accessProfiles: string;
  hostingKind: string;
  hostingOther: string;
  provider: string;
  instance: string;
  contractReference: string;
  serviceStatus: string;
  validUntil: string;
  technicalLead: string;
  technicalLeadSpecialty: string;
  technicalLeadCip: string;
}

export interface UsePlatformSheetFormParams {
  platform: PlatformSheet;
  onSaved: () => void;
}

export interface AuthorizationDialogProps {
  authorization: Authorization | null;
  levels: Level[];
  isEba: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export interface AuthorizationListProps {
  title: string;
  authorizations: Authorization[];
  canManage: boolean;
  empty: string;
  deletingId: string | null;
  onEdit: (a: Authorization) => void;
  onDelete: (id: string) => void;
}

export interface PlatformSheetCardProps {
  institutionId: string;
  platform: PlatformSheet;
  canEdit: boolean;
  onSaved: () => void;
}

// ---------- members ----------

export interface MembersData {
  members: Member[];
  grantableRoles: string[];
  selfUserId: string;
}

// One person with every staff role they hold or are invited to
export interface MemberGroup {
  email: string;
  fullName: string;
  userId: string;
  lastSignInAt: string;
  // Only invitations: the person has not created the account yet
  pending: boolean;
  isSelf: boolean;
  accesses: Member[];
}

export interface UsersPageState extends RemoteState<MembersData> {
  groups: MemberGroup[];
  query: string;
  setQuery: (q: string) => void;
  roleFilter: string;
  setRoleFilter: (role: string) => void;
  grantableRoles: string[];
}

export interface GrantMemberValues {
  email: string;
  role: string;
}

export interface UseGrantMemberParams {
  defaultRole: string;
  onGranted: () => void;
}

export interface UseRevokeMemberResult {
  revoke: (id: string) => void;
  revokingId: string | null;
}

export interface GrantMemberDialogProps {
  grantableRoles: string[];
  onClose: () => void;
  onGranted: () => void;
}

export interface MemberRowProps {
  group: MemberGroup;
  grantableRoles: string[];
  revokingId: string | null;
  onRevoke: (id: string) => void;
}

// ---------- audit ----------

export interface AuditFilters {
  module: string;
  from: string;
  to: string;
}

export interface AuditPageResult {
  events: AuditEvent[];
  hasMore: boolean;
  nextBeforeAt: string;
  nextBeforeId: string;
}

export interface AuditQuery extends AuditFilters {
  beforeAt: string;
  beforeId: string;
}

// One event as the list shows it: when, who and the changed fields already readable
export interface AuditRow {
  id: string;
  when: string;
  day: string;
  who: string;
  roleLabel: string;
  moduleLabel: string;
  actionLabel: string;
  actionClass: string;
  summary: string;
  changes: Array<{ field: string; before: string; after: string }>;
  // Sign-ins only (module 'access'): where from and how
  access: { ip: string; device: string; userAgent: string; method: string } | null;
}

export interface AuditPageState {
  rows: AuditRow[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  filters: AuditFilters;
  setFilter: <K extends keyof AuditFilters>(key: K, value: AuditFilters[K]) => void;
  clearFilters: () => void;
  loadMore: () => void;
  reload: () => void;
}

// ---------- optional modules ----------

// An optional module of the institution (InstitutionService.ListModules)
export interface InstitutionModule {
  key: string;
  name: string;
  enabled: boolean;
}

export interface ModulesData {
  modules: InstitutionModule[];
  canManage: boolean;
}

export interface UseSetModuleResult {
  setModule: (key: string, enabled: boolean) => void;
  savingKey: string | null;
}

// ---------- public site and brand ----------

export interface SiteData {
  site: Site;
  canEdit: boolean;
  // The platform superadmin: logo, colors and the design of the site
  canDesign: boolean;
}

// The form keeps four highlight slots; empty ones are dropped on save
export interface SiteValues {
  displayName: string;
  tagline: string;
  description: string;
  logoUrl: string;
  primaryColor: string;
  accentColor: string;
  phone: string;
  whatsappNumber: string;
  whatsappMessage: string;
  emailInfo: string;
  emailSupport: string;
  emailPrivacy: string;
  address: string;
  city: string;
  mapsUrl: string;
  // Social profiles; an empty one shows no button
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  tiktokUrl: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  highlights: SiteHighlight[];
  // Optional promo, main button and media of the split cover; empty parts fall back to the rest of the site
  hero: SiteHeroContent;
  // Blocks of the home page below the cover; they start from the suggested texts of the kind until saved
  sections: SiteSectionsContent;
  // Style, order and variants; sent only by the platform superadmin (the API keeps them for anyone else)
  design: SiteDesignChoice;
}

// ---------- site pop-up (Anuncios) ----------

export interface SitePopupEditorProps {
  // undefined while never configured: the controls start from the original look
  popup: SitePopupStyleChoice | undefined;
  canEdit: boolean;
  error?: string;
  onChange: (next: SitePopupStyleChoice | undefined) => void;
}

export interface SitePopupPreviewProps {
  popup: SitePopupStyleChoice | undefined;
  // Real announcements in their validity window (empty: sample ones are offered)
  featured: Announcement[];
  primaryColor: string;
  displayName: string;
}

export interface SitePopupFeaturedListProps {
  state: UseGetAnnouncementsResult;
}

export interface SitePopupsTabProps extends SitePopupEditorProps {
  // Brand of the unsaved form, for the preview's stand-in home page
  primaryColor: string;
  displayName: string;
}

// ---------- site settings navigation ----------

// One page of Configuración › Sitio web; the side menu shows one at a time
export type SiteSettingsSection = 'identity' | 'contact' | 'cover' | 'sections' | 'about' | 'notices' | 'appearance';

// What the editor shows: one section, or the summary (the site settings' landing page)
export type SiteSettingsView = SiteSettingsSection | 'summary';

export interface SiteSettingsNavItem {
  key: SiteSettingsSection;
  label: string;
  // Heading the item is listed under in the side menu
  group: string;
  icon: IconInput;
  // Only the platform superadmin edits it; dirección sees it locked
  platformOnly?: boolean;
}

export interface SiteSettingsNavProps {
  active: SiteSettingsView;
  canDesign: boolean;
  // Status of every page: red dot for errors, amber dot for unsaved changes, check when filled in
  statuses: Record<SiteSettingsSection, SiteSectionStatus>;
  // Every item is a link (its own URL); this runs on click, before the route changes
  onSelect: (view: SiteSettingsView) => void;
  footer?: ReactNode;
}

// ---------- site live preview ----------

export interface SiteLivePreviewProps {
  // The form as it is now, saved or not
  values: SiteValues;
  // Institution being edited: the preview reads its published site for what the form does not carry
  slug: string;
  // Part of the home the open settings page edits; the preview scrolls there
  focus: PreviewFocus;
  // Pinned as a column beside the form (wide screens) instead of the floating button and panel
  docked: boolean;
  // Undefined where the screen is too narrow to pin it
  onDockChange?: (docked: boolean) => void;
}

// Where each settings page stands: an error to fix, unsaved changes, filled in, or nothing to say
export type SiteSectionStatus = 'error' | 'dirty' | 'complete' | 'none';

// One row of the summary: a section, where it stands and what it still lacks
export interface SiteSummaryRow {
  section: SiteSettingsSection;
  status: SiteSectionStatus;
  // Essentials still empty, in the visitor's words; empty when complete or optional
  missing: string[];
  // Optional sections (notices, look) never count toward completion; they show their current state instead
  optional: boolean;
  note?: string;
}

export interface SiteSettingsSummaryProps {
  rows: SiteSummaryRow[];
  onSelect: (view: SiteSettingsView) => void;
}

// ---------- own site templates ----------

// Name and note typed when saving the current design as a template
export interface SiteTemplateDraft {
  name: string;
  description: string;
}

// The parts of the form a template carries (the design); identity, contact and social profiles stay the institution's
export type SiteTemplateValues = Pick<SiteValues, 'primaryColor' | 'accentColor' | 'heroBadge' | 'heroTitle' | 'heroSubtitle' | 'highlights' | 'hero' | 'sections' | 'design'>;

// What the templates panel needs: the list (loaded when the panel opens) and the save and delete calls
export interface UseSiteTemplatesResult {
  templates: SiteTemplate[];
  isLoading: boolean;
  error: string | null;
  reload: () => void;
  // id empty: a new template; otherwise rewrites that one with the current design
  save: (draft: SiteTemplateDraft, id?: string) => Promise<SiteTemplate | null>;
  remove: (id: string) => Promise<boolean>;
  // The id being saved ('' for a new one) or deleted, to disable its buttons
  busyId: string | null;
}
