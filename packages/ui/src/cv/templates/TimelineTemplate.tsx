'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { CvData } from '@cvforge/types';
import { cleanHighlights, contactItems, educationTitle, formatRange } from '../helpers';
import { CvPaper } from '../CvPaper';
import { CertificationLines, LanguageLines } from '../extras';

const TEAL = '#0f766e';
const LINE = '#9bd3cd';

const heading = { fontSize: '12pt', fontWeight: 700, color: TEAL, mt: '16px', mb: '8px' } as const;

/** Vertical rail with a dot per entry. */
function Rail({ children }: { children: ReactNode }) {
  return <Box sx={{ pl: '6mm', ml: '2mm', borderLeft: `2px solid ${LINE}` }}>{children}</Box>;
}

function Entry({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        position: 'relative',
        mb: '10px',
        breakInside: 'avoid',
        '&::before': {
          content: '""',
          position: 'absolute',
          left: 'calc(-6mm - 6px)',
          top: '5px',
          width: '10px',
          height: '10px',
          borderRadius: '50%',
          bgcolor: TEAL,
          border: '2px solid #fff',
        },
      }}
    >
      {children}
    </Box>
  );
}

export function TimelineTemplate({ data }: { data: CvData }) {
  const { basics, work, education, skills } = data;
  const { languages = [], certifications = [], projects = [] } = data;
  return (
    <CvPaper fontFamily='"Segoe UI", Roboto, Arial, sans-serif'>
      <Box sx={{ p: '14mm 16mm' }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 3,
            alignItems: 'flex-end',
            borderBottom: `3px solid ${TEAL}`,
            pb: '8px',
          }}
        >
          <Box>
            <Box component="h1" sx={{ fontSize: '24pt', fontWeight: 700, lineHeight: 1.15 }}>
              {basics.name || 'Your name'}
            </Box>
            {basics.label && (
              <Box sx={{ fontSize: '12pt', color: TEAL, mt: '2px' }}>{basics.label}</Box>
            )}
          </Box>
          <Box sx={{ fontSize: '9.5pt', textAlign: 'right', color: '#444' }}>
            {contactItems(basics).map((item) => (
              <Box key={item}>{item}</Box>
            ))}
          </Box>
        </Box>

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
            Experience
          </Box>
        )}
        <Rail>
          {work.map((job) => (
            <Entry key={job.id}>
              <Box sx={{ fontWeight: 700 }}>{job.position}</Box>
              <Box sx={{ color: '#555', fontSize: '9.5pt' }}>
                {[job.company, formatRange(job.startDate, job.endDate, job.current)]
                  .filter(Boolean)
                  .join('  |  ')}
              </Box>
              <Box component="ul" sx={{ pl: '16px', mt: '3px' }}>
                {cleanHighlights(job.highlights).map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </Box>
            </Entry>
          ))}
        </Rail>

        {education.length > 0 && (
          <Box component="h2" sx={heading}>
            Education
          </Box>
        )}
        <Rail>
          {education.map((ed) => (
            <Entry key={ed.id}>
              <Box sx={{ fontWeight: 700 }}>{ed.institution}</Box>
              <Box sx={{ color: '#555', fontSize: '9.5pt' }}>
                {[educationTitle(ed), formatRange(ed.startDate, ed.endDate)]
                  .filter(Boolean)
                  .join('  |  ')}
              </Box>
            </Entry>
          ))}
        </Rail>

        {projects.length > 0 && (
          <Box component="h2" sx={heading}>
            Projects
          </Box>
        )}
        <Rail>
          {projects.map((project) => (
            <Entry key={project.id}>
              <Box sx={{ fontWeight: 700 }}>{project.name}</Box>
              {project.url && <Box sx={{ color: '#555', fontSize: '9.5pt' }}>{project.url}</Box>}
              <Box>{project.description}</Box>
            </Entry>
          ))}
        </Rail>

        {skills.length > 0 && (
          <Box component="h2" sx={heading}>
            Skills
          </Box>
        )}
        {skills.map((group) => (
          <Box key={group.id} sx={{ mb: '5px' }}>
            <Box component="span" sx={{ fontWeight: 700, mr: '8px' }}>
              {group.name}
            </Box>
            {group.keywords.map((keyword) => (
              <Box
                key={keyword}
                component="span"
                sx={{
                  display: 'inline-block',
                  border: `1px solid ${LINE}`,
                  bgcolor: '#effaf8',
                  borderRadius: '10px',
                  px: '8px',
                  fontSize: '9pt',
                  mr: '4px',
                  mb: '3px',
                }}
              >
                {keyword}
              </Box>
            ))}
          </Box>
        ))}

        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: '10mm' }}>
          <Box>
            {languages.length > 0 && (
              <Box component="h2" sx={heading}>
                Languages
              </Box>
            )}
            <LanguageLines items={languages} />
          </Box>
          <Box>
            {certifications.length > 0 && (
              <Box component="h2" sx={heading}>
                Certifications
              </Box>
            )}
            <CertificationLines items={certifications} />
          </Box>
        </Box>
      </Box>
    </CvPaper>
  );
}
