import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ResetPasswordPage } from '@/features/auth/ResetPasswordPage';

// The URL carries a one-time token, so keep it out of search engines.
export const metadata: Metadata = {
  title: 'Reset password — CVForge',
  robots: { index: false, follow: false },
};

export default function ResetPassword() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordPage />
    </Suspense>
  );
}
