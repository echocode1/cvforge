'use client';
import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { MailCheck } from 'lucide-react';
import { useForgotPassword } from '@cvforge/api-client';
import { notify } from '@cvforge/ui';
import { errorMessage } from '@/lib/errors';
import { ROUTES } from '@/lib/routes';
import { AuthCard } from './AuthCard';

/** Matches the API's own cooldown, so "Send again" is never refused. */
const RESEND_SECONDS = 60;

export function ForgotPasswordPage() {
  const forgot = useForgotPassword();
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  function request(address: string) {
    forgot.mutate(
      { email: address },
      {
        onSuccess: () => {
          setSentTo(address);
          setCooldown(RESEND_SECONDS);
        },
        onError: (error) =>
          notify.error(errorMessage(error, 'Could not send the reset link. Please try again.')),
      },
    );
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const address = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(address)) return notify.error('Enter a valid email address.');
    request(address);
  }

  if (sentTo)
    return (
      <AuthCard
        title="Check your email"
        description={`If an account exists for ${sentTo}, we have sent a link to reset your password. It works for 1 hour.`}
      >
        <Box
          aria-hidden
          sx={{
            display: 'grid',
            placeItems: 'center',
            width: 48,
            height: 48,
            borderRadius: '50%',
            bgcolor: 'action.hover',
          }}
        >
          <MailCheck size={24} />
        </Box>
        <Typography variant="body2" color="text.secondary">
          Nothing in your inbox? Check your spam folder.
        </Typography>
        <Button
          variant="outlined"
          size="large"
          disabled={cooldown > 0 || forgot.isPending}
          onClick={() => request(sentTo)}
        >
          {forgot.isPending
            ? 'Sending…'
            : cooldown > 0
              ? `Send again in ${cooldown}s`
              : 'Send again'}
        </Button>
        <Button component={Link} href={ROUTES.signIn} color="inherit">
          Back to sign in
        </Button>
      </AuthCard>
    );

  return (
    <AuthCard
      title="Forgot your password?"
      description="Enter the email you signed up with and we will send you a link to choose a new password."
    >
      <Box component="form" onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          autoFocus
          required
        />
        <Button type="submit" variant="contained" size="large" disabled={forgot.isPending}>
          {forgot.isPending ? 'Sending…' : 'Send reset link'}
        </Button>
      </Box>
      <Typography variant="body2" textAlign="center">
        Remembered it? <Link href={ROUTES.signIn}>Back to sign in</Link>
      </Typography>
    </AuthCard>
  );
}
