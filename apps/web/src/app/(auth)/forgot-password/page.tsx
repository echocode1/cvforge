import type { Metadata } from 'next';
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage';

export const metadata: Metadata = { title: 'Forgot password — CVForge' };

export default function ForgotPassword() {
  return <ForgotPasswordPage />;
}
