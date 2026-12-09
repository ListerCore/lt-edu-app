import type { JSX, ReactNode } from 'react';
import { Footer } from '@/components/layout/footer';
import { Navbar } from '@/components/layout/navbar';
import { PublicAnnouncementShell } from '@/components/layout/public-announcement-shell';
import { SectionActivityProvider } from '@/components/providers/section-activity';
import { SiteBackground } from '@/components/layout/site-background';
import { SiteWhatsApp } from '@/components/layout/site-whatsapp';
import { ScrollReveal } from '@/components/providers/scroll-reveal';

interface PublicLayoutProps {
  children: ReactNode;
}

// Public pages share the backdrop, announcement bar coordinator, header, footer, WhatsApp button and scroll reveals
const PublicLayout = ({ children }: PublicLayoutProps): JSX.Element => (
  <SectionActivityProvider>
    <div data-site-public="" className="isolate flex min-h-screen flex-col bg-background">
      <SiteBackground />
      <ScrollReveal />
      <PublicAnnouncementShell navbar={<Navbar />}>{children}</PublicAnnouncementShell>
      <Footer />
      <SiteWhatsApp />
    </div>
  </SectionActivityProvider>
);

export default PublicLayout;
