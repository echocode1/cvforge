'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import type { CvImport } from '@cvforge/types';
import { brand } from '@cvforge/ui';

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** What we found in the uploaded CV, so the user can sanity-check it before choosing a template. */
export function ImportSummary({ item, onReset }: { item: CvImport; onReset: () => void }) {
  const { basics, work, education, skills, languages, certifications, projects } = item.data;
  const contact = [basics.email, basics.phone, basics.location, basics.url].filter(Boolean);
  const chips = [
    count(work.length, 'role', 'roles'),
    count(education.length, 'education entry', 'education entries'),
    count(skills.length, 'skill group', 'skill groups'),
    ...(languages?.length ? [count(languages.length, 'language', 'languages')] : []),
    ...(certifications?.length
      ? [count(certifications.length, 'certification', 'certifications')]
      : []),
    ...(projects?.length ? [count(projects.length, 'project', 'projects')] : []),
  ];
  return (
    <Card
      variant="outlined"
      component="section"
      aria-label="What we found"
      sx={{ p: { xs: 2, sm: 2.5 }, display: 'grid', gap: 1.5, borderColor: brand.line }}
    >
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <Box sx={{ flex: '1 1 260px', minWidth: 0 }}>
          <Typography variant="h5" component="h2" sx={{ wordBreak: 'break-word' }}>
            {basics.name || 'Name not found'}
          </Typography>
          {basics.label && <Typography color="text.secondary">{basics.label}</Typography>}
          {contact.length > 0 && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 0.5, wordBreak: 'break-word' }}
            >
              {contact.join('  ·  ')}
            </Typography>
          )}
        </Box>
        <Button variant="outlined" size="small" onClick={onReset}>
          Upload a different CV
        </Button>
      </Box>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        {chips.map((label) => (
          <Chip key={label} label={label} size="small" variant="outlined" />
        ))}
      </Box>
      <Typography variant="body2" color="text.secondary">
        From {item.fileName}. Your details are saved, so you can fill any template with them later
        from the Templates page. Check them in the editor after you pick a template.
      </Typography>
    </Card>
  );
}
