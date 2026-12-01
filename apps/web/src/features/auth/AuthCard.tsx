'use client';
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { AuthHeader } from './AuthHeader';

/** Page frame shared by the password-recovery screens: header, centred card, title and text. */
export function AuthCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <AuthHeader mode="recovery" />
      <Box
        component="main"
        sx={{ flex: 1, display: 'grid', placeItems: 'center', p: { xs: 2, sm: 3 } }}
      >
        <Box
          sx={{
            width: '100%',
            maxWidth: 420,
            display: 'grid',
            gap: 2,
            p: { xs: 2.5, sm: 3 },
            border: 1,
            borderColor: 'divider',
            borderRadius: 3,
            bgcolor: 'background.paper',
          }}
        >
          <Typography variant="h3" component="h1">
            {title}
          </Typography>
          {description && (
            <Typography color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
              {description}
            </Typography>
          )}
          {children}
        </Box>
      </Box>
    </Box>
  );
}
