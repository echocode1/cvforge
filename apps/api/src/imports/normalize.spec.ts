import { UnprocessableEntityException } from '@nestjs/common';
import { normalizeCvData } from './normalize';

describe('normalizeCvData', () => {
  it('places each detail in its field and adds ids', () => {
    const data = normalizeCvData({
      basics: {
        name: ' Ada  Okafor ',
        label: 'Designer',
        email: 'ada@example.com',
        phone: '+234 800',
        location: 'Lagos',
        url: '',
        summary: 'Hi.',
      },
      work: [
        {
          company: 'Acme',
          position: 'Lead',
          startDate: '2022-03',
          endDate: '',
          current: true,
          highlights: ['Did a thing', '  ', 'Did another'],
        },
      ],
      education: [
        {
          institution: 'UNILAG',
          studyType: 'B.Sc.',
          area: 'CS',
          startDate: '2014',
          endDate: '2018',
        },
      ],
      skills: [{ name: 'Design', keywords: ['Figma', 'Prototyping'] }],
      languages: [
        { language: 'English', level: 'Native' },
        { language: 'Yoruba', level: 'Native' },
      ],
    });
    expect(data.basics).toMatchObject({
      name: 'Ada Okafor',
      email: 'ada@example.com',
      phone: '+234 800',
    });
    expect(data.work).toEqual([
      {
        id: 'w1',
        company: 'Acme',
        position: 'Lead',
        startDate: '2022-03',
        endDate: '',
        current: true,
        highlights: ['Did a thing', 'Did another'],
      },
    ]);
    expect(data.education[0]?.id).toBe('e1');
    expect(data.skills).toEqual([{ id: 's1', name: 'Design', keywords: ['Figma', 'Prototyping'] }]);
    expect(data.languages?.map((l) => l.id)).toEqual(['l1', 'l2']);
    expect(data.certifications).toEqual([]);
  });

  it('does not trust the model: wrong types, huge text and empty entries are cleaned up', () => {
    const data = normalizeCvData({
      basics: { name: 42, email: { a: 1 }, summary: 'x'.repeat(5000) },
      work: [
        null,
        'oops',
        { company: '', position: '', highlights: [] },
        { company: 'Real', current: 'yes', highlights: ['y'.repeat(900)] },
      ],
      skills: [
        { name: 'Empty', keywords: [] },
        { name: '', keywords: ['One'] },
      ],
    });
    expect(data.basics.name).toBe('42');
    expect(data.basics.email).toBe('');
    expect(data.basics.summary).toHaveLength(2000);
    expect(data.work).toHaveLength(1);
    expect(data.work[0]?.current).toBe(false);
    expect(data.work[0]?.highlights[0]).toHaveLength(600);
    expect(data.skills).toEqual([{ id: 's2', name: 'Skills', keywords: ['One'] }]);
  });

  it('rejects output that holds no CV details at all', () => {
    expect(() => normalizeCvData({})).toThrow(UnprocessableEntityException);
    expect(() => normalizeCvData('nonsense')).toThrow(UnprocessableEntityException);
    expect(() => normalizeCvData({ basics: { name: '' }, work: [{ company: '' }] })).toThrow(
      UnprocessableEntityException,
    );
  });
});
