'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Inbox,
  ClipboardList,
  FolderOpen,
  Image as ImageIcon,
  GraduationCap,
  Users,
  MessageSquareQuote,
  Settings,
  BarChart3,
  LogOut,
  Mail,
  Mic,
  Sparkles,
  BookOpen,
  BadgeCheck,
  Link2,
  PenLine,
  BookMarked,
  UserPlus,
  MessagesSquare,
  MousePointerClick,
  Menu,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import { checkSave } from '@/lib/admin-client';
import { AdminNotices } from '@/components/admin/AdminNotices';
import type { AvailabilityStatus } from '@/types';
import { adm } from '@/lib/links';

type NavItem = { section: string } | { href: string; label: string; icon: typeof Inbox; exact: boolean };

const NAV: NavItem[] = [
  { href: adm('/'), label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: adm('/messages'), label: 'Messages', icon: Mail, exact: false },
  { section: 'PORTFOLIO' },
  { href: adm('/inquiries'), label: 'Inquiries', icon: Inbox, exact: false },
  { href: adm('/briefs'), label: 'Client Briefs', icon: ClipboardList, exact: false },
  { href: adm('/projects'), label: 'Projects', icon: FolderOpen, exact: false },
  { href: adm('/designs'), label: 'Designs', icon: ImageIcon, exact: false },
  { href: adm('/courses'), label: 'Courses', icon: GraduationCap, exact: false },
  { href: adm('/enrolments'), label: 'Enrolments', icon: Users, exact: false },
  { href: adm('/testimonials'), label: 'Testimonials', icon: MessageSquareQuote, exact: false },
  { section: 'ANYISRAEL.COM' },
  { href: adm('/blog'), label: 'Blog', icon: PenLine, exact: false },
  { href: adm('/comments'), label: 'Comments', icon: MessagesSquare, exact: false },
  { href: adm('/books'), label: 'Books', icon: BookMarked, exact: false },
  { href: adm('/links'), label: 'Link in bio', icon: Link2, exact: false },
  { href: adm('/subscribers'), label: 'Subscribers', icon: UserPlus, exact: false },
  { href: adm('/coaching-offers'), label: 'Mindset coaching', icon: Sparkles, exact: false },
  { href: adm('/speaking'), label: 'Speaking', icon: Mic, exact: false },
  { href: adm('/resources'), label: 'Resources', icon: BookOpen, exact: false },
  { href: adm('/brands'), label: 'Brands', icon: BadgeCheck, exact: false },
  { section: 'SITE' },
  { href: adm('/settings'), label: 'Settings', icon: Settings, exact: false },
  { href: adm('/downloads'), label: 'Downloads & clicks', icon: MousePointerClick, exact: false },
  { href: adm('/analytics'), label: 'Analytics', icon: BarChart3, exact: false },
];

const AVAIL: AvailabilityStatus[] = ['Available', 'Limited', 'Booked'];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [availability, setAvailability] = useState<AvailabilityStatus>('Available');

  // /login on admin.anyisrael.com, /admin/login elsewhere.
  const isLogin = pathname === '/admin/login' || pathname === '/login';

  useEffect(() => {
    if (isLogin) return;
    const supabase = createClient();
    supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'availability_status')
      .maybeSingle()
      .then(({ data }) => {
        if (data?.value) setAvailability(data.value as AvailabilityStatus);
      });
  }, [isLogin]);

  async function setAvail(next: AvailabilityStatus) {
    const prev = availability;
    setAvailability(next);
    const supabase = createClient();
    const res = await supabase
      .from('site_settings')
      .upsert({ key: 'availability_status', value: next }, { onConflict: 'key' });
    checkSave(res, { revert: () => setAvailability(prev) });
  }

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push(adm('/login'));
  }

  const active = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  if (isLogin) return <>{children}</>;

  return (
    <div className="min-h-screen bg-[var(--obsidian)] flex">
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-60 bg-[var(--graphite)] border-r border-[var(--steel)] flex flex-col transition-transform',
          'lg:translate-x-0 lg:static',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="h-16 px-6 flex items-center border-b border-[var(--steel)]">
          <Link href={adm('/')} className="mono-label text-[var(--platinum)]">
            ANIEKAN ISRAEL
          </Link>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV.map((item) => {
            if ('section' in item)
              return (
                <p key={item.section} className="mono-label text-[var(--mist)]/70 px-3 pt-4 pb-1 first:pt-1">
                  {item.section}
                </p>
              );
            const Icon = item.icon;
            const on = active(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors border-l-2',
                  on
                    ? 'border-[var(--silver)] text-[var(--platinum)] bg-[var(--steel)]/40'
                    : 'border-transparent text-[var(--mist)] hover:text-[var(--platinum)]'
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-[var(--steel)]">
          <button
            onClick={logout}
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-md text-sm text-[var(--mist)] hover:text-[var(--danger)] transition-colors"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-[var(--steel)] px-6 flex items-center gap-4 bg-[var(--obsidian)] sticky top-0 z-30">
          <button
            className="lg:hidden text-[var(--mist)]"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="ml-auto flex items-center gap-2">
            <span className="mono-label text-[var(--mist)] hidden sm:inline">AVAILABILITY</span>
            {AVAIL.map((a) => (
              <button
                key={a}
                onClick={() => setAvail(a)}
                className={cn(
                  'mono-label rounded-md px-2.5 py-1.5 border transition-colors',
                  availability === a
                    ? 'border-[var(--silver)] text-[var(--platinum)]'
                    : 'border-[var(--steel)] text-[var(--mist)] hover:text-[var(--platinum)]'
                )}
              >
                {a}
              </button>
            ))}
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-8">{children}</main>
        <AdminNotices />
      </div>
    </div>
  );
}
