'use client';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import { brand } from '../theme/theme';

/** Placeholder with the same shape as <CvCard/>: paper thumbnail, two text lines, two icon buttons. */
export function CvCardSkeleton() {
  return (
    <Card
      variant="outlined"
      aria-hidden
      sx={{
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        borderColor: brand.line,
      }}
    >
      <Box
        sx={{
          display: 'grid',
          justifyItems: 'center',
          height: 280,
          pt: 2,
          overflow: 'hidden',
          bgcolor: '#e9edf7',
        }}
      >
        <Skeleton
          variant="rectangular"
          animation="wave"
          sx={{ width: 270, maxWidth: '80%', height: 380, bgcolor: 'rgba(255,255,255,.7)' }}
        />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, p: 1.5, pl: 2 }}>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Skeleton variant="text" animation="wave" width="62%" sx={{ fontSize: '1.1rem' }} />
          <Skeleton variant="text" animation="wave" width="40%" sx={{ fontSize: '0.8rem' }} />
        </Box>
        <Skeleton variant="circular" animation="wave" width={34} height={34} />
        <Skeleton variant="circular" animation="wave" width={34} height={34} />
      </Box>
    </Card>
  );
}
