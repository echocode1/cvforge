'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { CvData } from '@cvforge/types';
import { cleanHighlights, educationTitle, formatRange } from '../helpers';
import { CvPaper } from '../CvPaper';

const BLUE = '#0b4ea2';
const MUTED = '#4a4a4a';

const heading = {
  fontSize: '11pt',
  fontWeight: 700,
  color: BLUE,
  borderBottom: `2px solid ${BLUE}`,
  pb: '3px',
  mt: '10px',
  mb: '5px',
} as const;

/** Europass-style row: a narrow label column on the left, content on the right. */
function Row({ label, children }: { label?: ReactNode; children: ReactNode }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: '38mm minmax(0, 1fr)',
        columnGap: '6mm',
        mb: '4px',
        breakInside: 'avoid',
      }}
    >
      <Box sx={{ fontSize: '9.5pt', color: MUTED }}>{label}</Box>
      <Box>{children}</Box>
    </Box>
  );
}

export function EuropassTemplate({ data }: { data: CvData }) {
  const { basics, work, education, skills } = data;
  const { languages = [], certifications = [], projects = [] } = data;
  const contact: [string, string][] = [
    ['Email', basics.email],
    ['Phone', basics.phone],
    ['Address', basics.location],
    ['Website', basics.url],
  ];
  return (
    <CvPaper fontFamily='"Open Sans", "Segoe UI", Arial, sans-serif'>
      <Box sx={{ p: '9mm 15mm', fontSize: '10pt' }}>
        <Box
          component="h1"
          sx={{ fontSize: '22pt', fontWeight: 700, color: BLUE, lineHeight: 1.15 }}
        >
          {basics.name || 'Your name'}
        </Box>
        {basics.label && (
          <Box sx={{ fontSize: '12pt', color: MUTED, mt: '2px' }}>{basics.label}</Box>
        )}

        <Box component="h2" sx={heading}>
          Personal information
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: '6mm' }}>
          {contact
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <Box
                key={label}
                sx={{ display: 'grid', gridTemplateColumns: '20mm minmax(0, 1fr)', mb: '3px' }}
              >
                <Box sx={{ fontSize: '9.5pt', color: MUTED }}>{label}</Box>
                <Box sx={{ wordBreak: 'break-word' }}>{value}</Box>
              </Box>
            ))}
        </Box>

        {basics.summary && (
          <>
            <Box component="h2" sx={heading}>
              About me
            </Box>
            <Row label="Profile">{basics.summary}</Row>
          </>
        )}

        {work.length > 0 && (
          <Box component="h2" sx={heading}>
            Work experience
          </Box>
        )}
        {work.map((job) => (
          <Row key={job.id} label={formatRange(job.startDate, job.endDate, job.current)}>
            <Box sx={{ fontWeight: 700 }}>{job.position}</Box>
            <Box sx={{ color: MUTED }}>{job.company}</Box>
            <Box component="ul" sx={{ pl: '16px', mt: '1px' }}>
              {cleanHighlights(job.highlights).map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </Box>
          </Row>
        ))}

        {education.length > 0 && (
          <Box component="h2" sx={heading}>
            Education and training
          </Box>
        )}
        {education.map((ed) => (
          <Row key={ed.id} label={formatRange(ed.startDate, ed.endDate)}>
            <Box sx={{ fontWeight: 700 }}>{educationTitle(ed)}</Box>
            <Box sx={{ color: MUTED }}>{ed.institution}</Box>
          </Row>
        ))}

        {languages.length > 0 && (
          <Box component="h2" sx={heading}>
            Language skills
          </Box>
        )}
        {languages.map((lang) => (
          <Row key={lang.id} label={lang.language}>
            {lang.level}
          </Row>
        ))}

        {skills.length > 0 && (
          <Box component="h2" sx={heading}>
            Skills
          </Box>
        )}
        {skills.map((group) => (
          <Row key={group.id} label={group.name}>
            {group.keywords.join(', ')}
          </Row>
        ))}

        {projects.length > 0 && (
          <Box component="h2" sx={heading}>
            Projects
          </Box>
        )}
        {projects.map((project) => (
          <Row key={project.id} label={project.name}>
            <Box>{project.description}</Box>
            {project.keywords.length > 0 && (
              <Box sx={{ color: MUTED, fontSize: '9.5pt' }}>{project.keywords.join(', ')}</Box>
            )}
          </Row>
        ))}

        {certifications.length > 0 && (
          <Box component="h2" sx={heading}>
            Certifications
          </Box>
        )}
        {certifications.map((cert) => (
          <Row key={cert.id} label={cert.date}>
            <b>{cert.name}</b>
            {cert.issuer && <Box component="span" sx={{ color: MUTED }}>{` — ${cert.issuer}`}</Box>}
          </Row>
        ))}
      </Box>
    </CvPaper>
  );
}
