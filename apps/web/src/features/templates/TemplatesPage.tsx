'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useCreateCv, useImports } from '@cvforge/api-client';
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
  const { data: imports } = useImports();
  const [sourceId, setSourceId] = useState('sample');
  const source = imports?.find((item) => item.id === sourceId);

  const start = (templateId: TemplateId, withSample: boolean) => {
    setActive(templateId);
    const label = TEMPLATE_LABELS[templateId];
    create.mutate(
      {
        title: source
          ? `${source.data.basics.name || 'My'} CV (${label})`
          : withSample
            ? `Sample CV (${label})`
            : 'Untitled CV',
        templateId,
        ...(source ? { data: source.data } : withSample ? { data: sampleCvData } : {}),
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
      {imports && imports.length > 0 && (
        <TextField
          select
          label="Fill templates with"
          value={source ? sourceId : 'sample'}
          onChange={(e) => setSourceId(e.target.value)}
          sx={{ maxWidth: 360 }}
        >
          <MenuItem value="sample">Sample content</MenuItem>
          {imports.map((item) => (
            <MenuItem key={item.id} value={item.id}>
              {item.data.basics.name || item.fileName} ({item.fileName})
            </MenuItem>
          ))}
        </TextField>
      )}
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
              data={source?.data ?? sampleCvData}
              busy={create.isPending && active === id}
              disabled={create.isPending}
              onUse={() => start(id, false)}
              {...(source ? {} : { onTrySample: () => start(id, true) })}
            />
          </RevealItem>
        ))}
      </RevealGroup>
    </Box>
  );
}
