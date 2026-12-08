import type { Metadata } from 'next';
import type { JSX } from 'react';
import { ComplaintsBookPage } from '@/features/protected/attention/components/complaints-book-page';
import { ModuleGuard } from '@/features/protected/dashboard/components/module-guard';

export const metadata: Metadata = { title: 'Libro de Reclamaciones' };

// Atención al público › Libro de Reclamaciones: dirección and secretaría
const ComplaintsBookRoute = (): JSX.Element => (
  <ModuleGuard module="complaints-book">
    <ComplaintsBookPage />
  </ModuleGuard>
);

export default ComplaintsBookRoute;
