'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import { alpha } from '@mui/material/styles';
import { brand } from '../theme/theme';
import { CvCardSkeleton } from '../dashboard/CvCardSkeleton';

const SIDEBAR_W = 232;
const onInk = { bgcolor: 'rgba(255,255,255,.14)' } as const;

/**
 * Whole-app placeholder with the same frame as <AppShell/>: ink sidebar, sticky-style header and a
 * card grid. Shown while the session is being checked, so the page does not jump when it loads.
 * `notice` renders above the grid (used for the "server is waking up" hint).
 */
export function AppShellSkeleton({ notice }: { notice?: ReactNode }) {
  return (
    <Box
      role="status"
      aria-busy="true"
      aria-label="Loading your workspace"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0,1fr)', md: `${SIDEBAR_W}px minmax(0,1fr)` },
        minHeight: '100dvh',
      }}
    >
      <Box
        aria-hidden
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          gap: 1,
          p: 1.5,
          bgcolor: brand.ink,
        }}
      >
        <Box sx={{ px: 1, py: 1.5, display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Skeleton variant="rounded" width={30} height={30} animation="wave" sx={onInk} />
          <Skeleton
            variant="text"
            width={90}
            animation="wave"
            sx={{ ...onInk, fontSize: '1.1rem' }}
          />
        </Box>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton
            key={i}
            variant="rounded"
            height={40}
            animation="wave"
            sx={{ ...onInk, opacity: i === 0 ? 1 : 0.6 }}
          />
        ))}
        <Skeleton variant="rounded" height={56} animation="wave" sx={{ ...onInk, mt: 'auto' }} />
      </Box>

      <Box sx={{ minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Box
          aria-hidden
          sx={{
            height: 56,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            px: { xs: 1.5, md: 3 },
            bgcolor: alpha('#ffffff', 0.9),
            borderBottom: `1px solid ${brand.line}`,
          }}
        >
          <Skeleton
            variant="circular"
            width={32}
            height={32}
            animation="wave"
            sx={{ display: { md: 'none' } }}
          />
          <Skeleton variant="text" width={110} animation="wave" sx={{ fontSize: '1.3rem' }} />
          <Skeleton variant="rounded" width={92} height={32} animation="wave" sx={{ ml: 'auto' }} />
        </Box>
        <Box
          sx={{ flex: 1, p: { xs: 2, md: 3 }, display: 'grid', gap: 2.5, alignContent: 'start' }}
        >
          {notice}
          <Box aria-hidden sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Skeleton
              variant="rounded"
              height={40}
              animation="wave"
              sx={{ width: { xs: '100%', sm: 320 } }}
            />
            <Skeleton
              variant="text"
              width={60}
              animation="wave"
              sx={{ display: { xs: 'none', sm: 'block' } }}
            />
          </Box>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 250px), 1fr))',
              gap: 2,
            }}
          >
            {[0, 1, 2].map((i) => (
              <CvCardSkeleton key={i} />
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
