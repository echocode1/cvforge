'use client';

import { useState, type FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import { ApiRequestError, useCvs, useDeleteAccount } from '@cvforge/api-client';
import { SettingsSection } from '@cvforge/ui';
import { ROUTES } from '@/lib/routes';
import { useAuth } from '../auth/AuthProvider';

export function DeleteAccountSection() {
  const { logout } = useAuth();
  const { data: cvs, isPending } = useCvs();
  const remove = useDeleteAccount();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');

  const close = () => {
    if (remove.isPending) return;
    setOpen(false);
    setPassword('');
    remove.reset();
  };

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!password) return;
    remove.mutate({ password }, { onSuccess: () => logout(ROUTES.home) });
  }

  return (
    <SettingsSection
      tone="danger"
      title="Delete account"
      description="Removes your account and every CV in it. This cannot be undone."
    >
      <div>
        <Button variant="outlined" color="error" onClick={() => setOpen(true)}>
          Delete my account
        </Button>
      </div>
      <Dialog open={open} onClose={close} fullWidth maxWidth="xs">
        <form onSubmit={submit}>
          <DialogTitle>Delete your account?</DialogTitle>
          <DialogContent sx={{ display: 'grid', gap: 2 }}>
            <DialogContentText component="div">
              {isPending ? (
                <Skeleton variant="text" width="85%" />
              ) : (
                <>
                  This permanently deletes your account and {cvs?.length ?? 0}{' '}
                  {cvs?.length === 1 ? 'saved CV' : 'saved CVs'}. Enter your password to confirm.
                </>
              )}
            </DialogContentText>
            {remove.isError && (
              <Alert severity="error" role="alert">
                {remove.error instanceof ApiRequestError
                  ? remove.error.message
                  : 'Could not delete your account.'}
              </Alert>
            )}
            <TextField
              autoFocus
              fullWidth
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={close} color="inherit" disabled={remove.isPending}>
              Cancel
            </Button>
            <Button
              type="submit"
              color="error"
              variant="contained"
              disabled={!password || remove.isPending}
            >
              {remove.isPending ? 'Deleting…' : 'Delete account'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </SettingsSection>
  );
}
