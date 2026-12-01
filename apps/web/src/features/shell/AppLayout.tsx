'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { FileText, LayoutTemplate, Settings, Upload } from 'lucide-react';
import { AppShell, notify, type ShellNavItem } from '@cvforge/ui';
import { ROUTES } from '@/lib/routes';
import { NewCvButton } from './NewCvButton';
import { useAuth } from '../auth/AuthProvider';

const NAV_ITEMS: ShellNavItem[] = [
  {
    label: 'My CVs',
    href: ROUTES.dashboard,
    icon: <FileText size={18} />,
    match: ['/dashboard', '/cvs'],
  },
  {
    label: 'Templates',
    href: ROUTES.templates,
    icon: <LayoutTemplate size={18} />,
    match: [ROUTES.templates],
  },
  {
    label: 'Upload CV',
    href: ROUTES.upload,
    icon: <Upload size={18} />,
    match: [ROUTES.upload],
  },
  {
    label: 'Settings',
    href: ROUTES.settings,
    icon: <Settings size={18} />,
    match: [ROUTES.settings],
  },
];

function titleFor(pathname: string) {
  if (pathname.startsWith('/cvs/')) return 'Editor';
  if (pathname.startsWith(ROUTES.templates)) return 'Templates';
  if (pathname.startsWith(ROUTES.upload)) return 'Upload CV';
  if (pathname.startsWith(ROUTES.settings)) return 'Settings';
  return 'My CVs';
}

export function AppLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  return (
    <AppShell
      navItems={NAV_ITEMS}
      pathname={pathname}
      title={titleFor(pathname)}
      headerActions={<NewCvButton />}
      userName={user?.name || user?.email || 'Account'}
      userNote={user?.name ? user.email : undefined}
      onLogout={() => {
        logout();
        router.replace(ROUTES.signIn);
        notify.success('You have been logged out.');
      }}
      backLink={{ label: 'Back to website', href: ROUTES.home }}
      linkComponent={Link}
    >
      {children}
    </AppShell>
  );
}
