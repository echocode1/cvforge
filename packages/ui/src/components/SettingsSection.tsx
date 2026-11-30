'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { brand } from '../theme/theme';

/** A titled block on the Settings page. `tone="danger"` is used for irreversible actions. */
export function SettingsSection({
  title,
  description,
  tone = 'default',
  children,
}: {
  title: string;
  description?: string;
  tone?: 'default' | 'danger';
  children: ReactNode;
}) {
  const danger = tone === 'danger';
  return (
    <Card
      variant="outlined"
      component="section"
      aria-label={title}
      sx={{
        p: { xs: 2, sm: 2.5 },
        display: 'grid',
        gap: 2,
        borderColor: danger ? alpha('#d32f2f', 0.4) : brand.line,
      }}
    >
      <Box>
        <Typography
          variant="h5"
          component="h2"
          sx={{ color: danger ? 'error.main' : 'text.primary' }}
        >
          {title}
        </Typography>
        {description && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, maxWidth: 560 }}>
            {description}
          </Typography>
        )}
      </Box>
      {children}
    </Card>
  );
}
