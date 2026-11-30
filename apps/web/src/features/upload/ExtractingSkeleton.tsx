'use client';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { CvCardSkeleton, SlowServerHint, brand } from '@cvforge/ui';

/** Shown while the CV is being read. Same shape as the result: a summary card, then template cards. */
export function ExtractingSkeleton() {
  return (
    <Box
      role="status"
      aria-busy="true"
      aria-label="Reading your CV"
      sx={{ display: 'grid', gap: 2.5 }}
    >
      <Typography color="text.secondary">
        Reading your CV on this server and organizing its sections.
      </Typography>
      <SlowServerHint active />
      <Card
        variant="outlined"
        aria-hidden
        sx={{ p: 2.5, display: 'grid', gap: 1.5, borderColor: brand.line }}
      >
        <Skeleton variant="text" width={180} animation="wave" sx={{ fontSize: '1.3rem' }} />
        <Skeleton variant="text" width="45%" animation="wave" />
        <Skeleton variant="text" width="60%" animation="wave" />
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} variant="rounded" width={86} height={26} animation="wave" />
          ))}
        </Box>
      </Card>
      <Box
        aria-hidden
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))',
          gap: 2,
        }}
      >
        {[0, 1, 2].map((i) => (
          <CvCardSkeleton key={i} />
        ))}
      </Box>
    </Box>
  );
}
