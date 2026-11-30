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
  education: /^(?:education(?:\s+(?:and|&)\s+training)?|academic\s+background|qualifications?)$/i,
  skills: /^(?:(?:core\s+)?competencies|(?:technical\s+)?skills|areas\s+of\s+expertise)$/i,
  languages: /^(?:languages|language\s+skills)$/i,
  certifications: /^(?:certifications?|licenses?)(?:\s+and\s+certifications?)?$/i,
  projects: /^(?:(?:selected\s+)?projects|independent\s+projects|portfolio)$/i,
};
const OTHER_HEADING = /^(?:references|referees)$/i;

const clean = (line: string) => line.replace(/\s+/g, ' ').trim();
const withoutBullet = (line: string) => line.replace(/^\s*[•●▪◦*-]+\s*/, '').trim();
const looksLikeRoleHeading = (line: string) => {
  const value = withoutBullet(line);
  return value.length < 100 && /^[A-Z]/.test(value) && !/[.!?]$/.test(value);
};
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
    /\b((?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+)?(?:19|20)\d{2})(?:\s*[-–—/]\s*|\s+to\s+)((?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+)?(?:19|20)\d{2}|present|current|now)\b/i,
  );
const dateFields = (range: RegExpMatchArray) => ({
  startDate: range[1] ?? '',
  endDate: /present|current|now/i.test(range[2] ?? '') ? '' : (range[2] ?? ''),
  current: /present|current|now/i.test(range[2] ?? ''),
});

/** Rule based extraction: preserves source wording and does not invent missing details. */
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
    else if (OTHER_HEADING.test(line.replace(/[:：]+$/, '').trim())) active = 'other';
    else sections[active].push(line);
  }

  const basics = { name: '', label: '', email: '', phone: '', location: '', url: '', summary: '' };
  const header = sections.header;
  const contactText = header.join(' ');
  basics.email = contactText.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/)?.[0] ?? '';
  basics.phone = contactText.match(/(?:\+?\d[\d ()./-]{7,}\d)/)?.[0]?.trim() ?? '';
  basics.url = contactText.match(/(?:https?:\/\/|www\.)[^\s,)]+/i)?.[0] ?? '';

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
  let pendingWorkDates: RegExpMatchArray | null = null;
  for (const line of sections.work) {
    const range = dateRange(line);
    const bullet = /^[•●▪◦*-]/.test(line);
    const current = work[work.length - 1];
    if (range && !bullet) {
      const content = withoutBullet(line)
        .replace(range[0], ' ')
        .replace(/^\s*[|·–—-]+|[|·–—-]+\s*$/g, '')
        .trim();
      if (!content) {
        if (current && !current.startDate) Object.assign(current, dateFields(range));
        else pendingWorkDates = range;
        continue;
      }
      const parts = content
        .split(/\s+[|·—–-]\s+|\s+@\s+/)
        .map((part) => part.trim())
        .filter(Boolean);
      work.push({
        position: parts[0] ?? content,
        company: parts[1] ?? '',
        ...dateFields(range),
        highlights: [],
      });
      pendingWorkDates = null;
    } else if (bullet) {
      if (current) current.highlights.push(withoutBullet(line));
    } else if (/\s+[—–-]\s+/.test(line)) {
      const parts = withoutBullet(line)
        .split(/\s+[—–-]\s+/)
        .map((part) => part.trim());
      work.push({
        position: parts[0] ?? withoutBullet(line),
        company: parts.slice(1).join(' — '),
        ...(pendingWorkDates
          ? dateFields(pendingWorkDates)
          : { startDate: '', endDate: '', current: false }),
        highlights: [],
      });
      pendingWorkDates = null;
    } else if (!current || (current.startDate && looksLikeRoleHeading(line))) {
      work.push({
        position: withoutBullet(line),
        company: '',
        ...(pendingWorkDates
          ? dateFields(pendingWorkDates)
          : { startDate: '', endDate: '', current: false }),
        highlights: [],
      });
      pendingWorkDates = null;
    } else if (!current.company) {
      current.company = withoutBullet(line);
    } else if (current.startDate && current.highlights.length) {
      current.highlights[current.highlights.length - 1] += ` ${withoutBullet(line)}`;
    } else {
      current.highlights.push(withoutBullet(line));
    }
  }

  type EducationEntry = {
    institution: string;
    studyType: string;
    area: string;
    startDate: string;
    endDate: string;
  };
  const education: EducationEntry[] = [];
  let pendingEducationDates: RegExpMatchArray | null = null;
  for (const line of sections.education) {
    const range = dateRange(line);
    const current = education[education.length - 1];
    if (range) {
      const content = withoutBullet(line)
        .replace(range[0], ' ')
        .replace(/^\s*[|·–—-]+|[|·–—-]+\s*$/g, '')
        .trim();
      if (!content) {
        if (current && !current.startDate) Object.assign(current, dateFields(range));
        else pendingEducationDates = range;
        continue;
      }
      const [area, institution] = content.split(/\s+[—–-]\s+/, 2);
      education.push({
        institution: institution ?? area ?? content,
        studyType: '',
        area: institution ? (area ?? '') : '',
        startDate: range[1] ?? '',
        endDate: /present|current|now/i.test(range[2] ?? '') ? '' : (range[2] ?? ''),
      });
      pendingEducationDates = null;
    } else {
      const content = withoutBullet(line);
      const [area, institution] = content.split(/\s+[—–-]\s+/, 2);
      const entry: EducationEntry = {
        institution: institution ?? area ?? content,
        studyType: '',
        area: institution ? (area ?? '') : '',
        startDate: '',
        endDate: '',
      };
      if (pendingEducationDates) Object.assign(entry, dateFields(pendingEducationDates));
      education.push(entry);
      pendingEducationDates = null;
    }
  }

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
  const projects: Array<{ name: string; url: string; description: string; keywords: string[] }> =
    [];
  for (const line of sections.projects) {
    const content = withoutBullet(line);
    const title = content.match(/^(.+?)\s+[—–-]\s+(?:personal\s+project|project)\b/i);
    if (title || !projects.length) {
      projects.push({
        name: title?.[1]?.trim() ?? content,
        url: '',
        description: '',
        keywords: [],
      });
    } else {
      const project = projects[projects.length - 1]!;
      project.description = [project.description, content].filter(Boolean).join(' ');
    }
  }

  return { basics, work, education, skills, languages, certifications, projects };
}
