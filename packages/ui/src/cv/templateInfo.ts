import type { TemplateId } from '@cvforge/types';

/** One-line description shown on the Templates page. Keep in step with the template components. */
export const TEMPLATE_DESCRIPTIONS: Record<TemplateId, string> = {
  minimal:
    'A clean single column in a sans-serif face with thin section rules. Works for most roles and prints cleanly.',
  modern:
    'A dark sidebar holds contact details and skills, with your experience in a wide main column.',
  classic: 'A traditional layout with a centred header, serif type and small-caps headings.',
};
