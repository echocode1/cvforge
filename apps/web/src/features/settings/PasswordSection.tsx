'use client';

import { useState, type FormEvent } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { useChangePassword } from '@cvforge/api-client';
import { SettingsSection, notify } from '@cvforge/ui';
import { errorMessage } from '@/lib/errors';

export function PasswordSection({ onNotice }: { onNotice: (message: string) => void }) {
  const change = useChangePassword();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    if (next.length < 8) return notify.error('Use at least 8 characters for the new password.');
    if (next !== confirm) return notify.error('The new passwords do not match.');
    change.mutate(
      { currentPassword: current, newPassword: next },
      {
        onSuccess: () => {
          setCurrent('');
          setNext('');
          setConfirm('');
          onNotice('Password changed');
        },
        onError: (error) => notify.error(errorMessage(error, 'Could not change your password.')),
      },
    );
  }

  return (
    <SettingsSection
      title="Password"
      description="Use at least 8 characters. You stay signed in on this device."
    >
      <Box component="form" onSubmit={submit} sx={{ display: 'grid', gap: 2, maxWidth: 480 }}>
        <TextField
          label="Current password"
          type="password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          autoComplete="current-password"
          required
        />
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
          <TextField
            label="New password"
            type="password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            autoComplete="new-password"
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
        </Box>
        <Box>
          <Button
            type="submit"
            variant="contained"
            disabled={change.isPending || !current || !next || !confirm}
          >
            {change.isPending ? 'Changing…' : 'Change password'}
          </Button>
        </Box>
      </Box>
    </SettingsSection>
  );
}
