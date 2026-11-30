'use client';

import Box from '@mui/material/Box';
import type { CvData } from '@cvforge/types';
import { cleanHighlights, contactItems, educationTitle, formatRange } from '../helpers';
import { CvPaper } from '../CvPaper';
import { CertificationLines, LanguageLines, ProjectBlocks } from '../extras';

const WINE = '#7a1f3d';
const PANEL = '#eef1f5';

const mainHeading = {
  fontSize: '11.5pt',
  fontWeight: 700,
  color: WINE,
  mt: '16px',
  mb: '6px',
} as const;
const sideHeading = {
  fontSize: '10.5pt',
  fontWeight: 700,
  color: '#1f2a37',
  borderBottom: '1px solid #c5cdd8',
  pb: '3px',
  mt: '16px',
  mb: '6px',
} as const;

/** Main column on the left, light information panel on the right. */
export function CorporateTemplate({ data }: { data: CvData }) {
  const { basics, work, education, skills } = data;
  const { languages = [], certifications = [], projects = [] } = data;
  return (
    <CvPaper fontFamily='Calibri, "Segoe UI", Arial, sans-serif'>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 64mm', minHeight: '297mm' }}>
        <Box sx={{ p: '16mm 10mm 14mm 16mm' }}>
          <Box component="h1" sx={{ fontSize: '26pt', fontWeight: 700, lineHeight: 1.1 }}>
            {basics.name || 'Your name'}
          </Box>
          {basics.label && (
            <Box sx={{ fontSize: '13pt', color: WINE, mt: '3px' }}>{basics.label}</Box>
          )}
          <Box sx={{ width: '18mm', height: '3px', bgcolor: WINE, mt: '8px' }} />

          {basics.summary && (
            <>
              <Box component="h2" sx={mainHeading}>
                Profile
              </Box>
              <Box component="p">{basics.summary}</Box>
            </>
          )}

          {work.length > 0 && (
            <Box component="h2" sx={mainHeading}>
              Professional experience
            </Box>
          )}
          {work.map((job) => (
            <Box key={job.id} sx={{ mb: '10px', breakInside: 'avoid' }}>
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
            </Box>
          ))}

          {education.length > 0 && (
            <Box component="h2" sx={mainHeading}>
              Education
            </Box>
          )}
          {education.map((ed) => (
            <Box key={ed.id} sx={{ mb: '6px' }}>
              <Box sx={{ fontWeight: 700 }}>{ed.institution}</Box>
              <Box sx={{ color: '#555', fontSize: '9.5pt' }}>
                {[educationTitle(ed), formatRange(ed.startDate, ed.endDate)]
                  .filter(Boolean)
                  .join('  |  ')}
              </Box>
            </Box>
          ))}

          {projects.length > 0 && (
            <Box component="h2" sx={mainHeading}>
              Projects
            </Box>
          )}
          <ProjectBlocks items={projects} />
        </Box>

        <Box sx={{ bgcolor: PANEL, p: '16mm 8mm 14mm', fontSize: '9.5pt' }}>
          <Box component="h2" sx={{ ...sideHeading, mt: 0 }}>
            Contact
          </Box>
          {contactItems(basics).map((item) => (
            <Box key={item} sx={{ mb: '3px', wordBreak: 'break-word' }}>
              {item}
            </Box>
          ))}

          {skills.length > 0 && (
            <Box component="h2" sx={sideHeading}>
              Skills
            </Box>
          )}
          {skills.map((group) => (
            <Box key={group.id} sx={{ mb: '6px' }}>
              <b>{group.name}</b>
              <Box sx={{ color: '#444' }}>{group.keywords.join(', ')}</Box>
            </Box>
          ))}

          {languages.length > 0 && (
            <Box component="h2" sx={sideHeading}>
              Languages
            </Box>
          )}
          <LanguageLines items={languages} />

          {certifications.length > 0 && (
            <Box component="h2" sx={sideHeading}>
              Certifications
            </Box>
          )}
          <CertificationLines items={certifications} />
        </Box>
      </Box>
    </CvPaper>
  );
}
