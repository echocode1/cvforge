'use client';

import Box from '@mui/material/Box';
import type { CvData } from '@cvforge/types';
import { cleanHighlights, contactItems, educationTitle, formatRange } from '../helpers';
import { CvPaper } from '../CvPaper';
import { CertificationLines, LanguageLines, ProjectBlocks } from '../extras';

const NAVY = '#1c2b3a';
const GOLD = '#b8975a';

const heading = {
  fontSize: '12pt',
  fontWeight: 700,
  color: NAVY,
  borderBottom: `1px solid ${GOLD}`,
  pb: '3px',
  mt: '14px',
  mb: '7px',
} as const;

const split = { display: 'flex', justifyContent: 'space-between', gap: 2 } as const;

export function ExecutiveTemplate({ data }: { data: CvData }) {
  const { basics, work, education, skills } = data;
  const { languages = [], certifications = [], projects = [] } = data;
  return (
    <CvPaper fontFamily='Georgia, "Times New Roman", serif'>
      <Box sx={{ bgcolor: NAVY, color: '#fff', p: '12mm 18mm 8mm' }}>
        <Box
          component="h1"
          sx={{ fontSize: '27pt', fontWeight: 400, letterSpacing: '0.03em', lineHeight: 1.1 }}
        >
          {basics.name || 'Your name'}
        </Box>
        {basics.label && (
          <Box sx={{ fontSize: '12.5pt', color: '#e0c48c', mt: '4px' }}>{basics.label}</Box>
        )}
        <Box sx={{ fontSize: '9.5pt', color: '#cfd6dd', mt: '8px' }}>
          {contactItems(basics).join('   |   ')}
        </Box>
      </Box>

      <Box sx={{ p: '4mm 18mm 14mm' }}>
        {basics.summary && (
          <>
            <Box component="h2" sx={heading}>
              Executive summary
            </Box>
            <Box component="p" sx={{ fontSize: '11pt' }}>
              {basics.summary}
            </Box>
          </>
        )}

        {work.length > 0 && (
          <Box component="h2" sx={heading}>
            Career history
          </Box>
        )}
        {work.map((job) => (
          <Box key={job.id} sx={{ mb: '10px', breakInside: 'avoid' }}>
            <Box sx={split}>
              <b>{job.company}</b>
              <Box component="span" sx={{ whiteSpace: 'nowrap' }}>
                {formatRange(job.startDate, job.endDate, job.current)}
              </Box>
            </Box>
            <Box sx={{ fontStyle: 'italic', color: '#444' }}>{job.position}</Box>
            <Box component="ul" sx={{ pl: '18px', mt: '3px' }}>
              {cleanHighlights(job.highlights).map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </Box>
          </Box>
        ))}

        {projects.length > 0 && (
          <Box component="h2" sx={heading}>
            Selected projects
          </Box>
        )}
        <ProjectBlocks items={projects} />

        {education.length > 0 && (
          <Box component="h2" sx={heading}>
            Education
          </Box>
        )}
        {education.map((ed) => (
          <Box key={ed.id} sx={{ ...split, mb: '4px' }}>
            <span>
              <b>{ed.institution}</b>
              {educationTitle(ed) && `, ${educationTitle(ed)}`}
            </span>
            <Box component="span" sx={{ whiteSpace: 'nowrap' }}>
              {formatRange(ed.startDate, ed.endDate)}
            </Box>
          </Box>
        ))}

        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: '10mm' }}>
          <Box>
            {skills.length > 0 && (
              <Box component="h2" sx={heading}>
                Core competencies
              </Box>
            )}
            {skills.map((group) => (
              <Box key={group.id} sx={{ mb: '4px' }}>
                <b>{group.name}</b>
                <Box sx={{ color: '#444' }}>{group.keywords.join(', ')}</Box>
              </Box>
            ))}
          </Box>
          <Box>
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
        </Box>
      </Box>
    </CvPaper>
  );
}
