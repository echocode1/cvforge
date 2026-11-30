'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Snackbar from '@mui/material/Snackbar';
import { RevealGroup, RevealItem } from '@cvforge/ui';
import { DeleteAccountSection } from './DeleteAccountSection';
import { PasswordSection } from './PasswordSection';
import { ProfileSection } from './ProfileSection';

export function SettingsPage() {
  const [notice, setNotice] = useState<string | null>(null);
  return (
    <Box sx={{ maxWidth: 760 }}>
      <RevealGroup stagger={0.08} sx={{ display: 'grid', gap: 2 }}>
        <RevealItem>
          <ProfileSection onNotice={setNotice} />
        </RevealItem>
        <RevealItem>
          <PasswordSection onNotice={setNotice} />
        </RevealItem>
        <RevealItem>
          <DeleteAccountSection />
        </RevealItem>
      </RevealGroup>
      <Snackbar
        open={notice !== null}
        autoHideDuration={2800}
        onClose={() => setNotice(null)}
        message={notice}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}
