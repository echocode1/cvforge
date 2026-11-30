'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useCreateCv } from '@cvforge/api-client';
import { TEMPLATE_IDS, sampleCvData, type TemplateId } from '@cvforge/types';
import {
  RevealGroup,
  RevealItem,
  TEMPLATE_DESCRIPTIONS,
  TEMPLATE_LABELS,
  TemplateChoiceCard,
} from '@cvforge/ui';

/** Same auto-fill grid as the dashboard: adds columns on wide screens instead of stretching cards. */
const GRID = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))',
  gap: 2,
} as const;

export function TemplatesPage() {
  const router = useRouter();
  const create = useCreateCv();
  const [active, setActive] = useState<TemplateId | null>(null);

  const start = (templateId: TemplateId, withSample: boolean) => {
    setActive(templateId);
    const label = TEMPLATE_LABELS[templateId];
    create.mutate(
      {
        title: withSample ? `Sample CV (${label})` : 'Untitled CV',
        templateId,
        ...(withSample ? { data: sampleCvData } : {}),
      },
      {
        onSuccess: (cv) => router.push(`/cvs/${cv.id}`),
        onError: () => setActive(null),
      },
    );
  };

  return (
    <Box sx={{ display: 'grid', gap: 2.5 }}>
      <Typography color="text.secondary" sx={{ maxWidth: 680, textWrap: 'balance' }}>
        Every template uses the same content, so you can switch later without retyping. Start blank,
        or load sample content to see a template filled in.
      </Typography>
      {create.isError && (
        <Alert severity="error" role="alert">
          Could not create the CV. Check your connection and try again.
        </Alert>
      )}
      <RevealGroup stagger={0.08} sx={GRID}>
        {TEMPLATE_IDS.map((id) => (
          <RevealItem key={id}>
            <TemplateChoiceCard
              name={TEMPLATE_LABELS[id]}
              description={TEMPLATE_DESCRIPTIONS[id]}
              templateId={id}
              data={sampleCvData}
              busy={create.isPending && active === id}
              disabled={create.isPending}
              onUse={() => start(id, false)}
              onTrySample={() => start(id, true)}
            />
          </RevealItem>
        ))}
      </RevealGroup>
    </Box>
  );
}
