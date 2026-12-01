'use client';

import Box from '@mui/material/Box';
import { RevealGroup, RevealItem, notify } from '@cvforge/ui';
import { DeleteAccountSection } from './DeleteAccountSection';
import { PasswordSection } from './PasswordSection';
import { ProfileSection } from './ProfileSection';

export function SettingsPage() {
  return (
    <Box sx={{ maxWidth: 760 }}>
      <RevealGroup stagger={0.08} sx={{ display: 'grid', gap: 2 }}>
        <RevealItem>
          <ProfileSection onNotice={notify.success} />
        </RevealItem>
        <RevealItem>
          <PasswordSection onNotice={notify.success} />
        </RevealItem>
        <RevealItem>
          <DeleteAccountSection />
        </RevealItem>
      </RevealGroup>
    </Box>
  );
}
