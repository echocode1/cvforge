'use client';

import { Suspense, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import { useCv } from '@cvforge/api-client';
import { SlowServerHint, notify } from '@cvforge/ui';
import { CvEditor } from './CvEditor';
import { ROUTES } from '@/lib/routes';
import { EditorSkeleton } from './EditorSkeleton';

export function EditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: cv, isPending, error } = useCv(params.id);
  const failed = Boolean(error) || (!isPending && !cv);

  useEffect(() => {
    if (!failed) return;
    notify.error('This CV could not be loaded. It may have been deleted.');
    router.replace(ROUTES.dashboard);
  }, [failed, router]);

  if (isPending || failed) {
    return (
      <Box sx={{ display: 'grid', gap: 2 }}>
        <SlowServerHint active={isPending} />
        <EditorSkeleton />
      </Box>
    );
  }
  // key = id so local draft state resets only when switching CVs
  return (
    <Suspense fallback={<EditorSkeleton />}>
      <CvEditor key={cv.id} cv={cv} />
    </Suspense>
  );
}
