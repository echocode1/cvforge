import type { TemplateId } from '@cvforge/types';

/** One-line description shown on the Templates page. Keep in step with the template components. */
export const TEMPLATE_DESCRIPTIONS: Record<TemplateId, string> = {
  minimal:
    'A clean single column in a sans-serif face with thin section rules. Works for most roles and prints cleanly.',
  modern:
    'A dark sidebar holds contact details and skills, with your experience in a wide main column.',
  classic: 'A traditional layout with a centred header, serif type and small-caps headings.',
  europass:
    'The familiar European format: blue headings with a label column on the left. Suits applications in the EU, institutions and NGOs.',
  ats: 'Black and white, one column and standard headings. The safest choice for online application portals and recruiter software.',
  executive:
    'A navy header band, serif type and a career-history focus. Suits managers, directors and senior hires.',
  timeline:
    'A vertical timeline shows your path at a glance, with skills as tags. Works well for design, marketing and creative roles.',
  corporate:
    'A wine-red accent with a light information panel on the right. Suits banking, consulting, sales and operations roles.',
  academic:
    'Dates in the left margin and education first. Suits research, teaching, scholarship and public-sector applications.',
  technical:
    'Technical skills first, then experience and projects. Suits software, data and IT roles.',
};
