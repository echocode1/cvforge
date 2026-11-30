'use client';

import Box from '@mui/material/Box';
import type { CvData } from '@cvforge/types';
import { cleanHighlights, contactItems, educationTitle, formatRange } from '../helpers';
import { CvPaper } from '../CvPaper';
import { CertificationLines, LanguageLines, ProjectBlocks } from '../extras';

const INDIGO = '#3730a3';

const heading = {
  fontSize: '11pt',
  fontWeight: 700,
  color: INDIGO,
  borderLeft: `3px solid ${INDIGO}`,
  pl: '8px',
  mt: '15px',
  mb: '7px',
} as const;

const split = { display: 'flex', justifyContent: 'space-between', gap: 2 } as const;

/** Skills first, then experience and projects: the order engineers and IT recruiters scan for. */
export function TechnicalTemplate({ data }: { data: CvData }) {
  const { basics, work, education, skills } = data;
  const { languages = [], certifications = [], projects = [] } = data;
  return (
    <CvPaper fontFamily='Inter, "Segoe UI", Roboto, Arial, sans-serif'>
      <Box sx={{ p: '14mm 16mm' }}>
        <Box component="h1" sx={{ fontSize: '25pt', fontWeight: 700, lineHeight: 1.1 }}>
          {basics.name || 'Your name'}
        </Box>
        {basics.label && (
          <Box sx={{ fontSize: '12.5pt', color: INDIGO, mt: '3px' }}>{basics.label}</Box>
        )}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            columnGap: '14px',
            fontSize: '9.5pt',
            color: '#444',
            mt: '6px',
          }}
        >
          {contactItems(basics).map((item) => (
            <span key={item}>{item}</span>
          ))}
        </Box>

        {basics.summary && (
          <Box component="p" sx={{ mt: '10px' }}>
            {basics.summary}
          </Box>
        )}

        {skills.length > 0 && (
          <Box component="h2" sx={heading}>
            Technical skills
          </Box>
        )}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '30mm minmax(0, 1fr)',
            columnGap: '5mm',
            rowGap: '3px',
          }}
        >
          {skills.map((group) => (
            <Box key={group.id} sx={{ display: 'contents' }}>
              <Box sx={{ fontWeight: 700 }}>{group.name}</Box>
              <Box>{group.keywords.join(', ')}</Box>
            </Box>
          ))}
        </Box>

        {work.length > 0 && (
          <Box component="h2" sx={heading}>
            Experience
          </Box>
        )}
        {work.map((job) => (
          <Box key={job.id} sx={{ mb: '9px', breakInside: 'avoid' }}>
            <Box sx={split}>
              <span>
                <b>{job.position}</b>
                {job.company && `, ${job.company}`}
              </span>
              <Box component="span" sx={{ color: '#555', whiteSpace: 'nowrap', fontSize: '9.5pt' }}>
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

        {projects.length > 0 && (
          <Box component="h2" sx={heading}>
            Projects
          </Box>
        )}
        <ProjectBlocks items={projects} monoKeywords />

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
            <Box component="span" sx={{ color: '#555', whiteSpace: 'nowrap', fontSize: '9.5pt' }}>
              {formatRange(ed.startDate, ed.endDate)}
            </Box>
          </Box>
        ))}

        {certifications.length > 0 && (
          <Box component="h2" sx={heading}>
            Certifications
          </Box>
        )}
        <CertificationLines items={certifications} />

        {languages.length > 0 && (
          <Box component="h2" sx={heading}>
            Languages
          </Box>
        )}
        <LanguageLines items={languages} />
      </Box>
    </CvPaper>
  );
}
