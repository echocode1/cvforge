'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import type { CvData, TemplateId } from '@cvforge/types';
import { CvDocument } from '../cv/CvDocument';

const PAPER_W = 794;
const PAPER_H = 1123;
const THUMB_ZOOM = 0.34;

export interface TemplateChoiceCardProps {
  name: string;
  description: string;
  templateId: TemplateId;
  /** Sample content used for the live preview. */
  data: CvData;
  /** True while a CV is being created from this card: the preview shimmers and buttons lock. */
  busy?: boolean;
  /** Lock the buttons while another card is busy. */
  disabled?: boolean;
  onUse: () => void;
  /** Leave out to hide "Try with sample" (for example when the preview already shows the user's own details). */
  onTrySample?: () => void;
}

/** One template on the Templates page: live preview, short description, and two ways to start. */
export function TemplateChoiceCard({
  name,
  description,
  templateId,
  data,
  busy,
  disabled,
  onUse,
  onTrySample,
}: TemplateChoiceCardProps) {
  const locked = Boolean(busy || disabled);
  return (
    <Card
      variant="feature"
      sx={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}
    >
      <Box
        sx={{
          position: 'relative',
          display: 'grid',
          justifyItems: 'center',
          height: 280,
          pt: 2,
          overflow: 'hidden',
          bgcolor: '#e9edf7',
        }}
      >
        <Box
          sx={{
            zoom: THUMB_ZOOM,
            width: PAPER_W,
            height: PAPER_H,
            boxShadow: '0 12px 28px -12px rgba(15,23,48,.5)',
            pointerEvents: 'none',
          }}
          aria-hidden
        >
          <CvDocument data={data} templateId={templateId} />
        </Box>
        {busy && (
          <Skeleton
            variant="rectangular"
            animation="wave"
            aria-hidden
            sx={{
              position: 'absolute',
              inset: 0,
              height: '100%',
              bgcolor: 'rgba(233,237,247,.75)',
            }}
          />
        )}
      </Box>

      <Box sx={{ display: 'grid', gap: 1.5, p: 2, flex: 1, alignContent: 'space-between' }}>
        <Box>
          <Typography variant="h6" component="h2">
            {name}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {description}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            size="small"
            disabled={locked}
            onClick={onUse}
            aria-label={`Use the ${name} template`}
          >
            {busy ? 'Creating…' : 'Use this template'}
          </Button>
          {onTrySample && (
            <Button
              variant="outlined"
              size="small"
              disabled={locked}
              onClick={onTrySample}
              aria-label={`Try the ${name} template with sample content`}
            >
              Try with sample
            </Button>
          )}
        </Box>
      </Box>
    </Card>
  );
}
