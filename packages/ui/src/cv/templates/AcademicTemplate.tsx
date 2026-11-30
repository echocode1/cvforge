'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { CvData } from '@cvforge/types';
import { cleanHighlights, contactItems, educationTitle, formatRange } from '../helpers';
import { CvPaper } from '../CvPaper';

const heading = {
  fontSize: '12pt',
  fontWeight: 700,
  borderBottom: '1px solid #8a8a8a',
  pb: '2px',
  mt: '12px',
  mb: '5px',
} as const;

/** Dates in a left column, details on the right: the layout most university CVs use. */
function Row({ dates, children }: { dates?: string; children: ReactNode }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: '32mm minmax(0, 1fr)',
        columnGap: '5mm',
        mb: '5px',
        breakInside: 'avoid',
      }}
    >
      <Box sx={{ fontSize: '10pt', color: '#444' }}>{dates}</Box>
      <Box>{children}</Box>
    </Box>
  );
}

export function AcademicTemplate({ data }: { data: CvData }) {
  const { basics, work, education, skills } = data;
  const { languages = [], certifications = [], projects = [] } = data;
  return (
    <CvPaper fontFamily='"Times New Roman", Times, Georgia, serif'>
      <Box sx={{ p: '13mm 18mm', fontSize: '10.5pt' }}>
        <Box component="h1" sx={{ fontSize: '21pt', fontWeight: 700, lineHeight: 1.15 }}>
          {basics.name || 'Your name'}
        </Box>
        {basics.label && <Box sx={{ fontStyle: 'italic', fontSize: '12pt' }}>{basics.label}</Box>}
        <Box sx={{ fontSize: '10pt', mt: '4px', color: '#333' }}>
          {contactItems(basics).join('  •  ')}
        </Box>

        {education.length > 0 && (
          <Box component="h2" sx={heading}>
            Education
          </Box>
        )}
        {education.map((ed) => (
          <Row key={ed.id} dates={formatRange(ed.startDate, ed.endDate)}>
            <b>{educationTitle(ed) || ed.institution}</b>
            {educationTitle(ed) && <Box>{ed.institution}</Box>}
          </Row>
        ))}

        {basics.summary && (
          <>
            <Box component="h2" sx={heading}>
              Profile
            </Box>
            <Box component="p">{basics.summary}</Box>
          </>
        )}

        {work.length > 0 && (
          <Box component="h2" sx={heading}>
            Professional experience
          </Box>
        )}
        {work.map((job) => (
          <Row key={job.id} dates={formatRange(job.startDate, job.endDate, job.current)}>
            <b>{job.position}</b>
            <Box sx={{ fontStyle: 'italic' }}>{job.company}</Box>
            <Box component="ul" sx={{ pl: '18px', mt: '2px' }}>
              {cleanHighlights(job.highlights).map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </Box>
          </Row>
        ))}

        {projects.length > 0 && (
          <Box component="h2" sx={heading}>
            Research and projects
          </Box>
        )}
        {projects.map((project) => (
          <Row key={project.id}>
            <b>{project.name}</b>
            {project.url && <Box component="span" sx={{ color: '#444' }}>{`, ${project.url}`}</Box>}
            <Box>{project.description}</Box>
          </Row>
        ))}

        {certifications.length > 0 && (
          <Box component="h2" sx={heading}>
            Awards and certifications
          </Box>
        )}
        {certifications.map((cert) => (
          <Row key={cert.id} dates={cert.date}>
            <b>{cert.name}</b>
            {cert.issuer && <Box component="span">{`, ${cert.issuer}`}</Box>}
          </Row>
        ))}

        {skills.length > 0 && (
          <Box component="h2" sx={heading}>
            Skills
          </Box>
        )}
        {skills.map((group) => (
          <Row key={group.id} dates={group.name}>
            {group.keywords.join(', ')}
          </Row>
        ))}

        {languages.length > 0 && (
          <Box component="h2" sx={heading}>
            Languages
          </Box>
        )}
        {languages.map((lang) => (
          <Row key={lang.id} dates={lang.language}>
            {lang.level}
          </Row>
        ))}
      </Box>
    </CvPaper>
  );
}
