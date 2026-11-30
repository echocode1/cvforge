import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service';
import type { CvExtractor } from './cv-extractor.service';
import { ImportsService, detectKind } from './imports.service';

const pdf = Buffer.from('%PDF-1.7 data');
const docx = Buffer.from([0x50, 0x4b, 0x03, 0x04, 1, 2, 3]);

function setup() {
  const cvImport = {
    findMany: jest.fn().mockResolvedValue([]),
    create: jest.fn(({ data }: { data: { fileName: string; data: unknown } }) =>
      Promise.resolve({ id: 'i1', createdAt: new Date('2026-12-01T10:00:00Z'), ...data }),
    ),
    deleteMany: jest.fn().mockResolvedValue({ count: 1 }),
  };
  const extractor = {
    extract: jest
      .fn()
      .mockResolvedValue({ basics: { name: 'Ada' }, work: [], education: [], skills: [] }),
  };
  const service = new ImportsService(
    { cvImport } as unknown as PrismaService,
    extractor as unknown as CvExtractor,
  );
  return { cvImport, extractor, service };
}

describe('detectKind', () => {
  it('goes by the first bytes, not the name', () => {
    expect(detectKind(pdf)).toBe('pdf');
    expect(detectKind(docx)).toBe('docx');
    expect(detectKind(Buffer.from('MZ\x90 an exe'))).toBeNull();
    expect(detectKind(Buffer.from(''))).toBeNull();
  });
});

describe('ImportsService', () => {
  it('extracts, stores the details only (never the file) and returns them', async () => {
    const { service, cvImport, extractor } = setup();
    const result = await service.create('u1', {
      originalname: 'ada-cv.pdf',
      size: pdf.length,
      buffer: pdf,
    });
    expect(extractor.extract).toHaveBeenCalledWith(pdf, 'pdf');
    const stored = cvImport.create.mock.calls[0]?.[0].data;
    expect(stored).toMatchObject({ userId: 'u1', fileName: 'ada-cv.pdf' });
    expect(JSON.stringify(stored)).not.toContain('%PDF');
    expect(result).toMatchObject({
      id: 'i1',
      fileName: 'ada-cv.pdf',
      data: { basics: { name: 'Ada' } },
    });
  });

  it('rejects a missing file and unsupported types before extraction', async () => {
    const { service, extractor } = setup();
    await expect(service.create('u1', undefined)).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.create('u1', { originalname: 'virus.pdf', size: 4, buffer: Buffer.from('MZ..') }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(extractor.extract).not.toHaveBeenCalled();
  });

  it("only deletes the caller's own saved details", async () => {
    const { service, cvImport } = setup();
    await expect(service.remove('u1', 'i1')).resolves.toEqual({ id: 'i1' });
    expect(cvImport.deleteMany).toHaveBeenCalledWith({ where: { id: 'i1', userId: 'u1' } });
    cvImport.deleteMany.mockResolvedValue({ count: 0 });
    await expect(service.remove('u1', 'nope')).rejects.toBeInstanceOf(NotFoundException);
  });
});
