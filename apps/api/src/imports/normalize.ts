import { UnprocessableEntityException } from '@nestjs/common';
import type { CvData } from '@cvforge/types';

const MAX = { short: 200, long: 2000, bullet: 600, list: 40 } as const;

function text(value: unknown, max: number = MAX.short): string {
  if (typeof value === 'string') return value.replace(/\s+/g, ' ').trim().slice(0, max);
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}
function records(value: unknown, cap: number): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (v): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v),
    )
    .slice(0, cap);
}
function strings(value: unknown, cap: number, max: number = MAX.short): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((v) => text(v, max))
    .filter(Boolean)
    .slice(0, cap);
}
const anyText = (...values: string[]) => values.some(Boolean);
const nextId = (prefix: string, list?: unknown[]) => `${prefix}${(list?.length ?? 0) + 1}`;

/**
 * Turns whatever the extractor returned into a valid CvData. Nothing from the document is trusted:
 * every field is coerced to a trimmed, length-limited string and empty entries are dropped.
 */
export function normalizeCvData(raw: unknown): CvData {
  const root = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const b =
    typeof root.basics === 'object' && root.basics !== null
      ? (root.basics as Record<string, unknown>)
      : {};

  const data: CvData = {
    basics: {
      name: text(b.name),
      label: text(b.label),
      email: text(b.email),
      phone: text(b.phone),
      location: text(b.location),
      url: text(b.url),
      summary: text(b.summary, MAX.long),
    },
    work: [],
    education: [],
    skills: [],
    languages: [],
    certifications: [],
    projects: [],
  };

  records(root.work, MAX.list).forEach((w) => {
    const job = {
      company: text(w.company),
      position: text(w.position),
      startDate: text(w.startDate, 40),
      endDate: text(w.endDate, 40),
      current: w.current === true,
      highlights: strings(w.highlights, 20, MAX.bullet),
    };
    if (anyText(job.company, job.position, ...job.highlights))
      data.work.push({ id: nextId('w', data.work), ...job });
  });
  records(root.education, MAX.list).forEach((e) => {
    const ed = {
      institution: text(e.institution),
      studyType: text(e.studyType),
      area: text(e.area),
      startDate: text(e.startDate, 40),
      endDate: text(e.endDate, 40),
    };
    if (anyText(ed.institution, ed.studyType, ed.area))
      data.education.push({ id: nextId('e', data.education), ...ed });
  });
  records(root.skills, MAX.list).forEach((s) => {
    const group = { name: text(s.name), keywords: strings(s.keywords, 40, 80) };
    if (group.keywords.length > 0 || group.name)
      data.skills.push({ id: nextId('s', data.skills), ...group, name: group.name || 'Skills' });
  });
  records(root.languages, MAX.list).forEach((l) => {
    const lang = { language: text(l.language, 80), level: text(l.level, 80) };
    if (lang.language) (data.languages ??= []).push({ id: nextId('l', data.languages), ...lang });
  });
  records(root.certifications, MAX.list).forEach((c) => {
    const cert = { name: text(c.name), issuer: text(c.issuer), date: text(c.date, 40) };
    if (cert.name)
      (data.certifications ??= []).push({ id: nextId('c', data.certifications), ...cert });
  });
  records(root.projects, MAX.list).forEach((p) => {
    const project = {
      name: text(p.name),
      url: text(p.url),
      description: text(p.description, MAX.long),
      keywords: strings(p.keywords, 30, 60),
    };
    if (project.name) (data.projects ??= []).push({ id: nextId('p', data.projects), ...project });
  });
  data.skills = data.skills.filter((s) => s.keywords.length > 0);

  const found =
    data.basics.name ||
    data.basics.email ||
    data.work.length ||
    data.education.length ||
    data.skills.length;
  if (!found)
    throw new UnprocessableEntityException(
      'We could not find CV details in this file. Try another file.',
    );
  return data;
}
