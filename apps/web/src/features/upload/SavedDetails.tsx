'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { Trash2 } from 'lucide-react';
import type { CvImport } from '@cvforge/types';
import { brand } from '@cvforge/ui';
import { timeAgo } from '@cvforge/utils';

/** Earlier uploads. Their details can fill any template without uploading again. */
export function SavedDetails({
  items,
  busy,
  onUse,
  onDelete,
}: {
  items: CvImport[];
  busy: boolean;
  onUse: (item: CvImport) => void;
  onDelete: (item: CvImport) => void;
}) {
  return (
    <Box component="section" aria-label="Saved details" sx={{ display: 'grid', gap: 1.25 }}>
      <Typography variant="h5" component="h2">
        Saved details
      </Typography>
      {items.map((item) => (
        <Card
          key={item.id}
          variant="outlined"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            p: 1.5,
            pl: 2,
            borderColor: brand.line,
          }}
        >
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography fontWeight={600} noWrap title={item.data.basics.name || item.fileName}>
              {item.data.basics.name || item.fileName}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
              {item.fileName} · {timeAgo(item.createdAt)}
            </Typography>
          </Box>
          <Button variant="contained" size="small" onClick={() => onUse(item)}>
            Use
          </Button>
          <Tooltip title="Delete these details">
            <span>
              <IconButton
                aria-label={`Delete saved details from ${item.fileName}`}
                disabled={busy}
                onClick={() => onDelete(item)}
              >
                <Trash2 size={18} />
              </IconButton>
            </span>
          </Tooltip>
        </Card>
      ))}
    </Box>
  );
}
