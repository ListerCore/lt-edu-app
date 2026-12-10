import type { Metadata } from 'next';
import type { JSX } from 'react';
import { ContactRequestsPage } from '@/features/protected/attention/components/contact-requests-page';
import { ModuleGuard } from '@/features/protected/dashboard/components/module-guard';

export const metadata: Metadata = { title: 'Consultas' };

// Atención al público › Consultas: dirección and secretaría
const ContactRequestsRoute = (): JSX.Element => (
  <ModuleGuard module="contact-requests">
    <ContactRequestsPage />
  </ModuleGuard>
);

export default ContactRequestsRoute;
