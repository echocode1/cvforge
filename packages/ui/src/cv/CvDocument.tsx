'use client';

import type { CvData, TemplateId } from '@cvforge/types';
import { AcademicTemplate } from './templates/AcademicTemplate';
import { AtsTemplate } from './templates/AtsTemplate';
import { ClassicTemplate } from './templates/ClassicTemplate';
import { CorporateTemplate } from './templates/CorporateTemplate';
import { EuropassTemplate } from './templates/EuropassTemplate';
import { ExecutiveTemplate } from './templates/ExecutiveTemplate';
import { MinimalTemplate } from './templates/MinimalTemplate';
import { ModernTemplate } from './templates/ModernTemplate';
import { TechnicalTemplate } from './templates/TechnicalTemplate';
import { TimelineTemplate } from './templates/TimelineTemplate';

export const TEMPLATE_LABELS: Record<TemplateId, string> = {
  minimal: 'Minimal',
  modern: 'Modern',
  classic: 'Classic',
  europass: 'Europass',
  ats: 'Plain ATS',
  executive: 'Executive',
  timeline: 'Timeline',
  corporate: 'Corporate',
  academic: 'Academic',
  technical: 'Technical',
};

/** Single entry point: give it data + a template id and it renders the A4 sheet. */
export function CvDocument({ data, templateId }: { data: CvData; templateId: TemplateId }) {
  switch (templateId) {
    case 'modern':
      return <ModernTemplate data={data} />;
    case 'classic':
      return <ClassicTemplate data={data} />;
    case 'europass':
      return <EuropassTemplate data={data} />;
    case 'ats':
      return <AtsTemplate data={data} />;
    case 'executive':
      return <ExecutiveTemplate data={data} />;
    case 'timeline':
      return <TimelineTemplate data={data} />;
    case 'corporate':
      return <CorporateTemplate data={data} />;
    case 'academic':
      return <AcademicTemplate data={data} />;
    case 'technical':
      return <TechnicalTemplate data={data} />;
    default:
      return <MinimalTemplate data={data} />;
  }
}
