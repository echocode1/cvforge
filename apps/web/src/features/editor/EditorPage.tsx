'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import { useCv } from '@cvforge/api-client';
import { SlowServerHint } from '@cvforge/ui';
import { CvEditor } from './CvEditor';
import { EditorSkeleton } from './EditorSkeleton';

export function EditorPage() {
  const params = useParams<{ id: string }>();
  const { data: cv, isPending, error } = useCv(params.id);

  if (isPending) {
    return (
      <Box sx={{ display: 'grid', gap: 2 }}>
        <SlowServerHint active />
        <EditorSkeleton />
      </Box>
    );
  }
  if (error || !cv) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error">
          This CV could not be loaded. It may have been deleted, or it belongs to another account.
        </Alert>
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
