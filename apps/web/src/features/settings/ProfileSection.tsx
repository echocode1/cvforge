'use client';

import { useState, type FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { ApiRequestError, useUpdateProfile } from '@cvforge/api-client';
import { SettingsSection } from '@cvforge/ui';
import { useAuth } from '../auth/AuthProvider';

export function ProfileSection({ onNotice }: { onNotice: (message: string) => void }) {
  const { user, updateUser } = useAuth();
  const update = useUpdateProfile();
  const [name, setName] = useState(user?.name ?? '');
  const dirty = name.trim() !== (user?.name ?? '');

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!dirty) return;
    update.mutate(
      { name: name.trim() },
      {
        onSuccess: (next) => {
          updateUser(next);
          setName(next.name ?? '');
          onNotice('Profile saved');
        },
      },
    );
  }

  return (
    <SettingsSection
      title="Profile"
      description="Your name appears in the sidebar. Your email is what you sign in with."
    >
      <Box component="form" onSubmit={submit} sx={{ display: 'grid', gap: 2, maxWidth: 480 }}>
        {update.isError && (
          <Alert severity="error" role="alert">
            {update.error instanceof ApiRequestError
              ? update.error.message
              : 'Could not save your profile.'}
          </Alert>
        )}
        <TextField
          label="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          slotProps={{ htmlInput: { maxLength: 80 } }}
        />
        <TextField
          label="Email"
          value={user?.email ?? ''}
          disabled
          helperText="Email cannot be changed yet."
        />
        <Box>
          <Button type="submit" variant="contained" disabled={!dirty || update.isPending}>
            {update.isPending ? 'Saving…' : 'Save profile'}
          </Button>
        </Box>
      </Box>
    </SettingsSection>
  );
}
