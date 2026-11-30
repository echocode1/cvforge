/**
 * CV data model. Loosely follows the open JSON Resume schema so imports/exports
 * to other tools stay easy. Templates render this shape and nothing else.
 */
export type TemplateId =
  | 'minimal'
  | 'modern'
  | 'classic'
  | 'europass'
  | 'ats'
  | 'executive'
  | 'timeline'
  | 'corporate'
  | 'academic'
  | 'technical';

/** Display order on the Templates page and in the editor's template picker. */
export const TEMPLATE_IDS: readonly TemplateId[] = [
  'minimal',
  'modern',
  'classic',
  'europass',
  'ats',
  'executive',
  'timeline',
  'corporate',
  'academic',
  'technical',
];

export interface CvBasics {
  name: string;
  label: string;
  email: string;
  phone: string;
  location: string;
  url: string;
  summary: string;
}

export interface CvWork {
  id: string;
  company: string;
  position: string;
  startDate: string; // free text or YYYY-MM
  endDate: string;
  current: boolean;
  highlights: string[];
}

export interface CvEducation {
  id: string;
  institution: string;
  studyType: string;
  area: string;
  startDate: string;
  endDate: string;
}

export interface CvSkillGroup {
  id: string;
  name: string;
  keywords: string[];
}

export interface CvLanguage {
  id: string;
  language: string;
  /** Free text, e.g. "Native", "C1 (Advanced)", "Professional working". */
  level: string;
}

export interface CvCertification {
  id: string;
  name: string;
  issuer: string;
  date: string;
}

export interface CvProject {
  id: string;
  name: string;
  url: string;
  description: string;
  keywords: string[];
}

/**
 * `languages`, `certifications` and `projects` are optional so CVs saved before they
 * existed keep loading. Templates must treat a missing array as empty.
 */
export interface CvData {
  basics: CvBasics;
  work: CvWork[];
  education: CvEducation[];
  skills: CvSkillGroup[];
  languages?: CvLanguage[];
  certifications?: CvCertification[];
  projects?: CvProject[];
}

export interface Cv {
  id: string;
  title: string;
  templateId: TemplateId;
  data: CvData;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCvInput {
  title: string;
  templateId?: TemplateId;
  data?: CvData;
}

export interface UpdateCvInput {
  title?: string;
  templateId?: TemplateId;
  data?: CvData;
}

export const emptyCvData: CvData = {
  basics: { name: '', label: '', email: '', phone: '', location: '', url: '', summary: '' },
  work: [],
  education: [],
  skills: [],
};

/**
 * Full-length sample used for template thumbnails and "Try with sample". It fills every
 * section a template can show, so each layout can be judged on a realistic one-page CV.
 */
export const sampleCvData: CvData = {
  basics: {
    name: 'Ada Okafor',
    label: 'Senior Product Designer',
    email: 'ada@example.com',
    phone: '+234 800 000 0000',
    location: 'Lagos, Nigeria',
    url: 'ada.design',
    summary:
      'Product designer with seven years of experience turning complex workflows into simple, accessible interfaces for fintech and logistics teams. Comfortable leading research, running design critiques and shipping alongside engineers.',
  },
  work: [
    {
      id: 'w1',
      company: 'Northwind Logistics',
      position: 'Senior Product Designer',
      startDate: '2022-03',
      endDate: '',
      current: true,
      highlights: [
        'Redesigned the dispatcher dashboard, cutting average task time by 31%.',
        'Built a shared component library now used by four product squads.',
        'Mentor three designers and run the weekly design critique.',
      ],
    },
    {
      id: 'w2',
      company: 'Paystack Labs',
      position: 'Product Designer',
      startDate: '2019-06',
      endDate: '2022-02',
      current: false,
      highlights: [
        'Led the onboarding flow redesign that lifted activation by 18%.',
        'Ran 40+ usability sessions and turned findings into a prioritised roadmap.',
      ],
    },
    {
      id: 'w3',
      company: 'Bright Studio',
      position: 'UI Designer',
      startDate: '2018-02',
      endDate: '2019-05',
      current: false,
      highlights: [
        'Delivered web and mobile interfaces for 12 client projects across retail and health.',
      ],
    },
  ],
  education: [
    {
      id: 'e1',
      institution: 'University of Lagos',
      studyType: 'B.Sc.',
      area: 'Computer Science',
      startDate: '2013',
      endDate: '2017',
    },
  ],
  skills: [
    {
      id: 's1',
      name: 'Design',
      keywords: ['Figma', 'Prototyping', 'Design systems', 'Accessibility'],
    },
    { id: 's2', name: 'Research', keywords: ['User interviews', 'Usability testing', 'Surveys'] },
    {
      id: 's3',
      name: 'Collaboration',
      keywords: ['Workshops', 'Roadmapping', 'Stakeholder reviews'],
    },
  ],
  languages: [
    { id: 'l1', language: 'English', level: 'Native' },
    { id: 'l2', language: 'Yoruba', level: 'Native' },
    { id: 'l3', language: 'French', level: 'B2 (Upper intermediate)' },
  ],
  certifications: [
    { id: 'c1', name: 'Google UX Design Certificate', issuer: 'Coursera', date: '2020' },
    {
      id: 'c2',
      name: 'Certified Usability Analyst',
      issuer: 'Human Factors International',
      date: '2021',
    },
  ],
  projects: [
    {
      id: 'p1',
      name: 'Open Dispatch Kit',
      url: 'github.com/ada/dispatch-kit',
      description:
        'Open-source UI kit for dispatch and tracking screens, adopted by two logistics start-ups.',
      keywords: ['React', 'Figma', 'Storybook'],
    },
  ],
};
