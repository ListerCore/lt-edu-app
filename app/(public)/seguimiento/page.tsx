import type { Metadata } from 'next';
import type { JSX } from 'react';
import { TrackingSearchPage } from '@/features/public/tracking/components/tracking-search-page';

export const metadata: Metadata = {
  title: 'Verificar un documento',
  description: 'Comprueba con su código si un horario, acta o constancia emitida por la institución es la versión vigente y quién la firmó.',
  alternates: { canonical: '/seguimiento' },
};

// Entry point of the public verification: the same path the QR of every printed seal opens, so it stays in Spanish
const Page = (): JSX.Element => <TrackingSearchPage />;

export default Page;
