import type { Metadata } from 'next';
import { Suspense, type JSX } from 'react';
import { PageSkeleton } from '@/features/protected/academic/components/academic-ui';
import { ClassroomPage } from '@/features/protected/classroom/components/classroom-page';
import { ModuleGuard } from '@/features/protected/dashboard/components/module-guard';

export const metadata: Metadata = { title: 'Aula virtual' };

// Rooms of the period; the API decides which ones the person reaches
const Page = (): JSX.Element => (
  <ModuleGuard module="classroom">
    {/* The catalog reads the period and the open group from the URL */}
    <Suspense fallback={<PageSkeleton />}>
      <ClassroomPage />
    </Suspense>
  </ModuleGuard>
);

export default Page;
