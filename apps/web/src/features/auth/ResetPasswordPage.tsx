'use client';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useResetPassword } from '@cvforge/api-client';
import { notify } from '@cvforge/ui';
import { errorMessage } from '@/lib/errors';
import { ROUTES } from '@/lib/routes';
import { AuthCard } from './AuthCard';

export function ResetPasswordPage() {
  const router = useRouter();
  const token = useSearchParams().get('token') ?? '';
  const reset = useResetPassword();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  if (!token)
    return (
      <AuthCard
        title="This link is not valid"
        description="The reset link is missing or incomplete. Request a new one to continue."
      >
        <Button component={Link} href={ROUTES.forgotPassword} variant="contained" size="large">
          Request a new link
        </Button>
        <Button component={Link} href={ROUTES.signIn} color="inherit">
          Back to sign in
        </Button>
      </AuthCard>
    );

  function submit(event: FormEvent) {
    event.preventDefault();
    if (password.length < 8) return notify.error('Use at least 8 characters for your password.');
    if (password !== confirm) return notify.error('The passwords do not match.');
    reset.mutate(
      { token, password },
      {
        onSuccess: () => {
          notify.success('Password updated. Sign in with your new password.');
          router.replace(ROUTES.signIn);
        },
        onError: (error) => notify.error(errorMessage(error, 'Could not reset your password.')),
      },
    );
  }

  return (
    <AuthCard title="Choose a new password" description="Pick something you have not used before.">
      <Box component="form" onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
        <TextField
          label="New password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          helperText="At least 8 characters"
          autoFocus
          required
        />
        <TextField
          label="Confirm new password"
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
          required
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={reset.isPending || !password || !confirm}
        >
          {reset.isPending ? 'Saving…' : 'Reset password'}
        </Button>
      </Box>
      <Typography variant="body2" textAlign="center">
        Link expired? <Link href={ROUTES.forgotPassword}>Request a new one</Link>
      </Typography>
    </AuthCard>
  );
}
