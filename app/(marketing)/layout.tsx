import { PublicHeader } from '@/components/menuquo/public-header';
import { PublicFooter } from '@/components/menuquo/public-footer';

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-stone-900">
      <PublicHeader />
      <div className="flex-1">{children}</div>
      <PublicFooter />
    </div>
  );
}
