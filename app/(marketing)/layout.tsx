import { PublicHeader } from '@/components/menuquo/public-header';
import { PublicFooter } from '@/components/menuquo/public-footer';

/**
 * Marketing shell. The Collage header is a fixed floating pill, so pages
 * manage their own top spacing: the home hero panel starts at the very top
 * (the pill floats over it), inner pages pad themselves clear of the pill.
 */
export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicHeader />
      <div className="flex-1">{children}</div>
      <PublicFooter />
    </div>
  );
}
