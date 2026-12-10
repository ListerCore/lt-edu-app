import type { JSX } from 'react';
import { TrackingNotFound } from '@/features/public/tracking/components/tracking-not-found';

// notFound() of TrackingDetail lands here instead of the generic 404 of the site
const NotFound = (): JSX.Element => <TrackingNotFound />;

export default NotFound;
