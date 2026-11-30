'use client';

import Box from '@mui/material/Box';
import type { CvData } from '@cvforge/types';
import { cleanHighlights, contactItems, educationTitle, formatRange } from '../helpers';
import { CvPaper } from '../CvPaper';
import { CertificationLines, LanguageLines, ProjectBlocks } from '../extras';

const heading = {
  fontSize: '11.5pt',
  fontWeight: 700,
  borderBottom: '1px solid #000',
  pb: '2px',
  mt: '14px',
  mb: '6px',
} as const;

const split = { display: 'flex', justifyContent: 'space-between', gap: 2 } as const;

/** Black on white, one column, standard headings: built to be read by applicant tracking systems. */
export function AtsTemplate({ data }: { data: CvData }) {
  const { basics, work, education, skills } = data;
  const { languages = [], certifications = [], projects = [] } = data;
  return (
    <CvPaper fontFamily="Arial, Helvetica, sans-serif">
      <Box sx={{ p: '14mm 17mm', color: '#000' }}>
        <Box component="h1" sx={{ fontSize: '20pt', fontWeight: 700, lineHeight: 1.2 }}>
          {basics.name || 'Your name'}
        </Box>
        {basics.label && <Box sx={{ fontSize: '11.5pt', mt: '1px' }}>{basics.label}</Box>}
        <Box sx={{ fontSize: '10pt', mt: '3px' }}>{contactItems(basics).join(' | ')}</Box>

        {basics.summary && (
          <>
            <Box component="h2" sx={heading}>
              Professional Summary
            </Box>
            <Box component="p">{basics.summary}</Box>
          </>
        )}

        {skills.length > 0 && (
          <Box component="h2" sx={heading}>
            Skills
          </Box>
        )}
        {skills.map((group) => (
          <Box key={group.id} sx={{ mb: '2px' }}>
            <b>{group.name}:</b> {group.keywords.join(', ')}
          </Box>
        ))}

        {work.length > 0 && (
          <Box component="h2" sx={heading}>
            Work Experience
          </Box>
        )}
        {work.map((job) => (
          <Box key={job.id} sx={{ mb: '9px', breakInside: 'avoid' }}>
            <Box sx={split}>
              <b>{[job.position, job.company].filter(Boolean).join(', ')}</b>
              <Box component="span" sx={{ whiteSpace: 'nowrap' }}>
                {formatRange(job.startDate, job.endDate, job.current)}
              </Box>
            </Box>
            <Box component="ul" sx={{ pl: '18px', mt: '2px' }}>
              {cleanHighlights(job.highlights).map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </Box>
          </Box>
        ))}

        {education.length > 0 && (
          <Box component="h2" sx={heading}>
            Education
          </Box>
        )}
        {education.map((ed) => (
          <Box key={ed.id} sx={{ ...split, mb: '3px' }}>
            <span>
              <b>{ed.institution}</b>
              {educationTitle(ed) && `, ${educationTitle(ed)}`}
            </span>
            <Box component="span" sx={{ whiteSpace: 'nowrap' }}>
              {formatRange(ed.startDate, ed.endDate)}
            </Box>
          </Box>
        ))}

        {projects.length > 0 && (
          <Box component="h2" sx={heading}>
            Projects
          </Box>
        )}
        <ProjectBlocks items={projects} muted="#000" />

        {certifications.length > 0 && (
          <Box component="h2" sx={heading}>
            Certifications
          </Box>
        )}
        <CertificationLines items={certifications} muted="#000" />

        {languages.length > 0 && (
          <Box component="h2" sx={heading}>
            Languages
          </Box>
        )}
        <LanguageLines items={languages} muted="#000" />
      </Box>
    </CvPaper>
  );
}
