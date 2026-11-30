'use client';

import Box from '@mui/material/Box';
import type { CvCertification, CvLanguage, CvProject } from '@cvforge/types';

/** Body renderers for the optional sections. Each template supplies its own heading and spacing. */

export function LanguageLines({ items, muted = '#555' }: { items: CvLanguage[]; muted?: string }) {
  return (
    <>
      {items.map((item) => (
        <Box key={item.id} sx={{ mb: '2px' }}>
          <b>{item.language}</b>
          {item.level && <Box component="span" sx={{ color: muted }}>{` — ${item.level}`}</Box>}
        </Box>
      ))}
    </>
  );
}

export function CertificationLines({
  items,
  muted = '#555',
}: {
  items: CvCertification[];
  muted?: string;
}) {
  return (
    <>
      {items.map((item) => (
        <Box key={item.id} sx={{ mb: '3px', breakInside: 'avoid' }}>
          <b>{item.name}</b>
          {[item.issuer, item.date].filter(Boolean).length > 0 && (
            <Box
              component="span"
              sx={{ color: muted }}
            >{` — ${[item.issuer, item.date].filter(Boolean).join(', ')}`}</Box>
          )}
        </Box>
      ))}
    </>
  );
}

export function ProjectBlocks({
  items,
  muted = '#555',
  monoKeywords = false,
}: {
  items: CvProject[];
  muted?: string;
  monoKeywords?: boolean;
}) {
  return (
    <>
      {items.map((item) => (
        <Box key={item.id} sx={{ mb: '8px', breakInside: 'avoid' }}>
          <Box>
            <b>{item.name}</b>
            {item.url && <Box component="span" sx={{ color: muted }}>{`  ${item.url}`}</Box>}
          </Box>
          {item.description && <Box>{item.description}</Box>}
          {item.keywords.length > 0 && (
            <Box
              sx={{
                color: muted,
                fontSize: '9.5pt',
                ...(monoKeywords && {
                  fontFamily: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
                  fontSize: '9pt',
                }),
              }}
            >
              {item.keywords.join(', ')}
            </Box>
          )}
        </Box>
      ))}
    </>
  );
}
