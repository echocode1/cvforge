'use client';

import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import { brand } from '@cvforge/ui';

/** Same layout as <CvEditor/>: toolbar, four section rows, and an A4 preview column. */
export function EditorSkeleton() {
  return (
    <Box
      role="status"
      aria-busy="true"
      aria-label="Loading your CV"
      sx={{ display: 'grid', gap: 2 }}
    >
      <Box aria-hidden sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
        <Skeleton variant="rounded" width={84} height={36} animation="wave" />
        <Skeleton
          variant="rounded"
          height={40}
          animation="wave"
          sx={{ flex: '1 1 220px', maxWidth: 360 }}
        />
        <Skeleton variant="rounded" width={210} height={34} animation="wave" />
        <Skeleton variant="text" width={120} animation="wave" sx={{ ml: 'auto' }} />
        <Skeleton variant="rounded" width={132} height={36} animation="wave" />
      </Box>
      <Box
        aria-hidden
        sx={{
          display: 'grid',
          gap: 3,
          alignItems: 'start',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(340px, 400px) minmax(0, 1fr)' },
        }}
      >
        <Box sx={{ display: 'grid', gap: 1 }}>
          <Box
            sx={{
              border: `1px solid ${brand.line}`,
              borderRadius: 3,
              p: 2,
              display: 'grid',
              gap: 1.5,
              bgcolor: '#fff',
            }}
          >
            <Skeleton variant="text" width={70} animation="wave" sx={{ fontSize: '1.1rem' }} />
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} variant="rounded" height={40} animation="wave" />
            ))}
          </Box>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} variant="rounded" height={54} animation="wave" />
          ))}
        </Box>
        <Box
          sx={{
            display: { xs: 'none', lg: 'flex' },
            justifyContent: 'center',
            bgcolor: 'action.hover',
            borderRadius: 2,
            p: 2,
          }}
        >
          <Skeleton
            variant="rectangular"
            animation="wave"
            sx={{ width: 508, maxWidth: '100%', height: 719, bgcolor: '#fff' }}
          />
        </Box>
      </Box>
    </Box>
  );
}
