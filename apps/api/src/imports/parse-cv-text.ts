type Section =
  | 'header'
  | 'summary'
  | 'work'
  | 'education'
  | 'skills'
  | 'languages'
  | 'certifications'
  | 'projects'
  | 'other';

const HEADING: Record<Exclude<Section, 'header' | 'other'>, RegExp> = {
  summary: /^(?:professional\s+)?(?:summary|profile|objective|about(?:\s+me)?)$/i,
  work: /^(?:work\s+)?(?:experience|employment(?:\s+history)?|career\s+history|work\s+history)$/i,
  education: /^(?:education|academic\s+background|qualifications?)$/i,
  skills: /^(?:(?:technical\s+)?skills|competencies|areas\s+of\s+expertise)$/i,
  languages: /^(?:languages|language\s+skills)$/i,
  certifications: /^(?:certifications?|licenses?)(?:\s+and\s+certifications?)?$/i,
  projects: /^(?:(?:selected\s+)?projects|portfolio)$/i,
};

const clean = (line: string) => line.replace(/\s+/g, ' ').trim();
const withoutBullet = (line: string) => line.replace(/^\s*[•●▪◦*-]+\s*/, '').trim();
const headingFor = (line: string): Section | null => {
  const value = line.replace(/[:：]+$/, '').trim();
  for (const [section, pattern] of Object.entries(HEADING)) {
    if (pattern.test(value)) return section as Section;
  }
  return null;
};
const isContact = (line: string) => /@|(?:https?:\/\/|www\.)|\+?\d[\d ()./-]{6,}/i.test(line);
const dateRange = (line: string) =>
  line.match(
    /\b(19\d{2}|20\d{2})(?:\s*[-–—/]|\s+to\s+)(?:(19\d{2}|20\d{2})|present|current|now)?\b/i,
  );

/** Rule based extraction: deliberately preserves source wording and does not invent missing details. */
export function parseCvText(source: string): Record<string, unknown> {
  const lines = source
    .replace(/\r/g, '\n')
    .replace(/[\u2028\u2029\f]/g, '\n')
    .split('\n')
    .map(clean)
    .filter(Boolean)
    .slice(0, 2000);
  const sections: Record<Section, string[]> = {
    header: [],
    summary: [],
    work: [],
    education: [],
    skills: [],
    languages: [],
    certifications: [],
    projects: [],
    other: [],
  };
  let active: Section = 'header';
  for (const line of lines) {
    const next = headingFor(line);
    if (next) active = next;
    else sections[active].push(line);
  }

  const basics = { name: '', label: '', email: '', phone: '', location: '', url: '', summary: '' };
  const header = sections.header;
  const contactText = header.join(' ');
  const email = contactText.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/);
  const phone = contactText.match(/(?:\+?\d[\d ()./-]{7,}\d)/);
  const url = contactText.match(/(?:https?:\/\/|www\.)[^\s,)]+/i);
  basics.email = email?.[0] ?? '';
  basics.phone = phone?.[0]?.trim() ?? '';
  basics.url = url?.[0] ?? '';

  const labeled: Record<string, keyof typeof basics> = {
    name: 'name',
    title: 'label',
    headline: 'label',
    position: 'label',
    location: 'location',
    address: 'location',
    email: 'email',
    phone: 'phone',
    website: 'url',
    portfolio: 'url',
  };
  for (const line of header) {
    const match = line.match(/^([a-z ]{2,16})\s*[:：]\s*(.+)$/i);
    const key = match?.[1];
    const value = match?.[2];
    if (!key || !value) continue;
    const field = labeled[key.trim().toLowerCase()];
    if (field) basics[field] = value.trim();
  }
  const people = header.filter((line) => !isContact(line) && !/^[a-z ]{2,16}\s*[:：]/i.test(line));
  basics.name ||= people[0] ?? '';
  basics.label ||= people[1] ?? '';
  basics.summary = sections.summary.join(' ').slice(0, 2000);

  type WorkEntry = {
    position: string;
    company: string;
    startDate: string;
    endDate: string;
    current: boolean;
    highlights: string[];
  };
  const work: WorkEntry[] = [];
  for (const line of sections.work) {
    const range = dateRange(line);
    const bullet = /^[•●▪◦*-]/.test(line);
    const entry = work[work.length - 1];
    if (range && !bullet) {
      const content = withoutBullet(line)
        .replace(range[0], ' ')
        .replace(/^\s*[|·–—-]+|[|·–—-]+\s*$/g, '')
        .trim();
      const parts = content
        .split(/\s+[|·]\s+|\s+@\s+/)
        .map((part) => part.trim())
        .filter(Boolean);
      const dates = range[0];
      const dateFields = {
        startDate: range[1] ?? '',
        endDate: /present|current|now/i.test(dates) ? '' : (range[2] ?? ''),
        current: /present|current|now/i.test(dates),
      };
      if (entry && !entry.startDate) {
        if (parts[0] && !entry.position) entry.position = parts[0];
        if (parts[1]) entry.company = parts[1];
        Object.assign(entry, dateFields);
      } else if (content) {
        work.push({
          position: parts[0] ?? content,
          company: parts[1] ?? '',
          ...dateFields,
          highlights: [],
        });
      } else if (entry) {
        Object.assign(entry, dateFields);
      }
    } else if (bullet) {
      if (entry) entry.highlights.push(withoutBullet(line));
    } else if (!entry || entry.startDate) {
      work.push({
        position: withoutBullet(line),
        company: '',
        startDate: '',
        endDate: '',
        current: false,
        highlights: [],
      });
    } else if (!entry.company) {
      entry.company = withoutBullet(line);
    } else {
      entry.highlights.push(withoutBullet(line));
    }
  }

  const education = sections.education.map((line) => ({
    institution: withoutBullet(line),
    studyType: '',
    area: '',
    startDate: '',
    endDate: '',
  }));
  const skillLines = sections.skills
    .flatMap((line) => withoutBullet(line).split(/[,;|•]/))
    .map((part) => part.trim())
    .filter(Boolean);
  const skills = skillLines.length ? [{ name: 'Skills', keywords: skillLines }] : [];
  const languages = sections.languages
    .flatMap((line) => withoutBullet(line).split(/[,;|]/))
    .map((language) => ({ language: language.trim(), level: '' }))
    .filter((item) => item.language);
  const certifications = sections.certifications.map((line) => ({
    name: withoutBullet(line),
    issuer: '',
    date: '',
  }));
  const projects = sections.projects.map((line) => ({
    name: withoutBullet(line),
    url: '',
    description: '',
    keywords: [],
  }));

  return { basics, work, education, skills, languages, certifications, projects };
}
