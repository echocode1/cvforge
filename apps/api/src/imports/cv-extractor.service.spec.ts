import { UnprocessableEntityException } from '@nestjs/common';
import * as mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';
import { CvExtractor } from './cv-extractor.service';

jest.mock('mammoth', () => ({
  extractRawText: jest.fn(({ buffer }: { buffer: Buffer }) =>
    buffer.toString() === 'broken'
      ? Promise.reject(new Error('bad zip'))
      : Promise.resolve({ value: buffer.toString() }),
  ),
}));

jest.mock('pdf-parse', () => ({
  PDFParse: jest.fn().mockImplementation(({ data }: { data: Buffer }) => ({
    getText: jest.fn().mockResolvedValue({ text: data.toString() }),
    destroy: jest.fn().mockResolvedValue(undefined),
  })),
}));

describe('CvExtractor', () => {
  beforeEach(() => jest.clearAllMocks());

  it('extracts PDF text locally and maps common CV sections', async () => {
    const text = [
      'Ada Okafor',
      'Product Designer',
      'ada@example.com',
      '+234 800 000 0000',
      'Summary',
      'Designer with experience building useful products.',
      'Experience',
      'Product Designer | Acme | 2021 - Present',
      'Improved the onboarding flow.',
      'Skills',
      'Figma, Research, Prototyping',
    ].join('\n');
    const data = await new CvExtractor().extract(Buffer.from(text), 'pdf');

    expect(PDFParse).toHaveBeenCalledWith({ data: Buffer.from(text) });
    expect(data.basics).toMatchObject({
      name: 'Ada Okafor',
      label: 'Product Designer',
      email: 'ada@example.com',
    });
    expect(data.work[0]).toMatchObject({
      company: 'Acme',
      position: 'Product Designer',
      current: true,
    });
    expect(data.work[0]?.highlights).toContain('Improved the onboarding flow.');
    expect(data.skills[0]?.keywords).toEqual(['Figma', 'Research', 'Prototyping']);
  });

  it('extracts Word text locally', async () => {
    const data = await new CvExtractor().extract(
      Buffer.from('Ada Okafor\nada@example.com'),
      'docx',
    );
    expect(mammoth.extractRawText).toHaveBeenCalled();
    expect(data.basics.name).toBe('Ada Okafor');
  });

  it('reports unreadable or image-only documents clearly', async () => {
    await expect(new CvExtractor().extract(Buffer.from('broken'), 'docx')).rejects.toBeInstanceOf(
      UnprocessableEntityException,
    );
    await expect(new CvExtractor().extract(Buffer.from('   '), 'pdf')).rejects.toThrow(
      /selectable text/,
    );
  });
});
