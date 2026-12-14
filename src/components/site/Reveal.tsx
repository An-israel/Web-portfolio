import { cn } from '@/lib/utils';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** kept for call-site compatibility */
  delay?: number;
  as?: 'div' | 'section' | 'li' | 'article';
}

/** A plain wrapper. Sections used to fade in on scroll; now they simply sit on the page. */
export function Reveal({ children, className, as: Tag = 'div' }: RevealProps) {
  return <Tag className={cn(className)}>{children}</Tag>;
}
