'use client';

import { Toaster } from 'sonner';

/**
 * One toast host for the whole app. Mount it once, near the root. Success toasts are green and
 * error toasts are red (richColors). Use `notify` to show them.
 */
export function AppToaster() {
  return (
    <Toaster
      richColors
      closeButton
      position="bottom-right"
      duration={4500}
      toastOptions={{ style: { fontFamily: 'inherit', fontSize: '0.9rem' } }}
    />
  );
}
