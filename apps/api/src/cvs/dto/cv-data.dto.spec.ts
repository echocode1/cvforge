import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { TEMPLATE_IDS, sampleCvData, type CvData } from '@cvforge/types';
import { CreateCvDto } from './create-cv.dto';
import { CvDataDto } from './cv-data.dto';

const check = (data: unknown) => validate(plainToInstance(CvDataDto, data));

describe('CvDataDto', () => {
  it('accepts the full sample, including languages, certifications and projects', async () => {
    expect(await check(sampleCvData)).toHaveLength(0);
  });

  it('accepts CVs saved before the optional sections existed', async () => {
    const legacy: CvData = {
      basics: sampleCvData.basics,
      work: sampleCvData.work,
      education: sampleCvData.education,
      skills: sampleCvData.skills,
    };
    expect(await check(legacy)).toHaveLength(0);
  });

  it('rejects a language whose level is not text', async () => {
    const bad = { ...sampleCvData, languages: [{ id: 'l1', language: 'French', level: 3 }] };
    expect(await check(bad)).not.toHaveLength(0);
  });

  it('rejects a project without a keywords array', async () => {
    const bad = { ...sampleCvData, projects: [{ id: 'p1', name: 'x', url: '', description: '' }] };
    expect(await check(bad)).not.toHaveLength(0);
  });
});

describe('CreateCvDto templateId', () => {
  const build = (templateId: string) =>
    validate(plainToInstance(CreateCvDto, { title: 'My CV', templateId }));

  it.each([...TEMPLATE_IDS])('accepts the %s template', async (id) => {
    expect(await build(id)).toHaveLength(0);
  });

  it('rejects an unknown template', async () => {
    expect(await build('fancy')).not.toHaveLength(0);
  });
});
