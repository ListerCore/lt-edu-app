'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { demoInstitutionSlugs } from '@/features/protected/academic/data/academic-data';
import { canAccess, canSeeTab, demoAvatarUrls, demoInstitutionNames, demoUserNames, institutionRoles, institutionTypeLabels, roleLabel } from '../data/permissions';
import type { InstitutionType, ModuleKey, PermissionAction, Role, UseWorkspaceResult, Workspace } from '../types';
import type { TabPage } from '../data/permissions';
import { useInstitutionManagement } from './use-institution-management';
import { useSessionWorkspace } from './use-session-workspace';

const STORAGE_KEY = 'lt-edu-workspace';
const DEFAULT_WORKSPACE: Workspace = { institutionType: 'EBR', role: 'director' };

let cached: Workspace | null = null;
const listeners = new Set<() => void>();

// Valid only when the role exists in that institution type
const isWorkspace = (value: unknown): value is Workspace => {
  const candidate = value as Partial<Workspace> | null;
  return Boolean(candidate?.institutionType && candidate.role && candidate.institutionType in institutionRoles && institutionRoles[candidate.institutionType].includes(candidate.role));
};

// The superadmin's preview choice in localStorage; a module-level cache keeps the snapshot stable between renders
const read = (): Workspace => {
  if (cached) return cached;
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    cached = isWorkspace(parsed) ? parsed : DEFAULT_WORKSPACE;
  } catch {
    cached = DEFAULT_WORKSPACE;
  }
  return cached;
};

const write = (next: Workspace): void => {
  cached = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Blocked storage: the choice lasts until the page reloads
  }
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// A role of the type, or the type's first one
const roleIn = (type: InstitutionType, role: Role): Role => (institutionRoles[type].includes(role) ? role : institutionRoles[type][0]);

// Institution type + role the panel shows, the institution it works on, its management type (from lt-edu-api) and
// the permission check, which hides modules the management type does not have.
// An institution role sees its own institution and role (the real session); the platform superadmin previews any
// role: over the deployment's institution in a client deployment, over the five demo institutions in the demo
export const useWorkspace = (): UseWorkspaceResult => {
  const stored = useSyncExternalStore(subscribe, read, () => DEFAULT_WORKSPACE);
  const { loaded, session } = useSessionWorkspace();

  const pinned = session?.scope === 'institution' ? session : null;
  const site = session?.scope === 'platform' ? session.institution : null;
  const institutionType = pinned?.institution.type ?? site?.type ?? stored.institutionType;
  const role = pinned ? pinned.role : roleIn(institutionType, stored.role);
  const institutionSlug = pinned?.institution.slug ?? site?.slug ?? demoInstitutionSlugs[institutionType];
  // The demo shows its sample people; a real deployment, the person signed in
  const real = Boolean(pinned ?? site);

  const { management, disabledModules, isPublic, reload: reloadManagement } = useInstitutionManagement(institutionType, institutionSlug);

  // Changing the type keeps the role when that type has it; otherwise falls back to the type's first role
  const setInstitutionType = useCallback((type: InstitutionType): void => {
    write({ institutionType: type, role: roleIn(type, read().role) });
  }, []);

  const setRole = useCallback(
    (next: Role): void => {
      if (institutionRoles[institutionType].includes(next)) write({ institutionType, role: next });
    },
    [institutionType],
  );

  const can = useCallback((module: ModuleKey, action: PermissionAction = 'view'): boolean => canAccess(institutionType, role, module, action, management, disabledModules), [institutionType, role, management, disabledModules]);

  const canTab = useCallback((page: TabPage, tab: string): boolean => canSeeTab(role, page, tab), [role]);

  return {
    institutionType,
    role,
    institutionSlug,
    canChooseType: loaded && session?.scope !== 'institution' && !site,
    canChooseRole: loaded && session?.scope !== 'institution',
    management,
    isPublic,
    reloadManagement,
    institutionName: pinned?.institution.name ?? site?.name ?? demoInstitutionNames[institutionType],
    institutionTypeLabel: institutionTypeLabels[institutionType],
    userName: real && session ? session.userName : demoUserNames[role],
    avatarUrl: real && session ? session.avatarUrl : (demoAvatarUrls[role] ?? null),
    roleLabel: roleLabel(role, institutionType),
    availableRoles: institutionRoles[institutionType],
    setInstitutionType,
    setRole,
    can,
    canTab,
  };
};
