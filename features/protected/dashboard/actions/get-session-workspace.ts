'use server';

import { cookies } from 'next/headers';
import { demoInstitutionSlugs } from '@/features/protected/academic/data/academic-data';
import { getAccountAction } from '@/features/protected/account/actions/account-actions';
import type { InstitutionKind } from '@/features/protected/account/types';
import { academicRpc } from '@/lib/api/grpc/academic';
import { SESSION_COOKIE } from '@/lib/auth/cookies';
import { siteInstitution } from '@/lib/site-institution';
import type { InstitutionType, Role, SessionInstitution, SessionWorkspace } from '../types';

const typeByKind: Record<InstitutionKind, InstitutionType> = { ebr: 'EBR', eba: 'EBA', ebe: 'EBE', cepre: 'CEPRE', institute: 'IEST' };

// lt-edu-api role codes (iam.roles) and the panel's roles
const roleByCode: Record<string, Role> = {
  director: 'director',
  academic_coordinator: 'coordinator',
  secretary: 'secretary',
  teacher: 'teacher',
  tutor: 'tutor',
  assistant: 'assistant',
  psychologist: 'psychologist',
  treasurer: 'treasurer',
  student: 'student',
  guardian: 'guardian',
};

const isKind = (kind: string): kind is InstitutionKind => kind in typeByKind;

// The institution this deployment serves (APP__SITE__INSTITUTION), for the platform superadmin. A demo slug
// answers null: the demo keeps the type selector over its five institutions
const siteWorkspace = async (): Promise<SessionInstitution | null> => {
  const slug = siteInstitution();
  if (Object.values(demoInstitutionSlugs).includes(slug)) return null;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const result = await academicRpc.getContext({ institutionSlug: slug }, { token });
  const context = result.ok ? result.data.context : undefined;
  if (!context || !isKind(context.institutionKind)) return null;
  return { slug: context.institutionSlug, name: context.institutionName, type: typeByKind[context.institutionKind] };
};

// Who works in the panel, from the real session (GET /auth/me): an institution role is pinned to its own
// institution and role; the platform superadmin keeps the workspace selector. null when the session cannot be read
export const getSessionWorkspaceAction = async (): Promise<SessionWorkspace | null> => {
  const account = await getAccountAction();
  if (!account.ok || !account.data) return null;
  const { roles, activeRoleId, fullName, avatarUrl } = account.data;
  const active = roles.find((role) => role.id === activeRoleId) ?? roles.find((role) => role.scope === 'institution') ?? roles[0];
  const person = { userName: fullName, avatarUrl };

  if (active?.scope === 'institution' && active.institution && isKind(active.institution.kind)) {
    const { slug, name, kind } = active.institution;
    // An unknown role code gets the narrowest view; lt-edu-api checks every call anyway
    return { scope: 'institution', institution: { slug, name, type: typeByKind[kind] }, role: roleByCode[active.code] ?? 'student', ...person };
  }
  return { scope: 'platform', institution: await siteWorkspace(), ...person };
};
