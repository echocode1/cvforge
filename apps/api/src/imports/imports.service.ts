import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { CvData, CvImport } from '@cvforge/types';
import { PrismaService } from '../prisma/prisma.service';
import { CvExtractor, type CvFileKind } from './cv-extractor.service';

export interface UploadedCv {
  originalname: string;
  size: number;
  buffer: Buffer;
}

/** Decide the file type from its first bytes, never from the name or the browser's claim. */
export function detectKind(buffer: Buffer): CvFileKind | null {
  if (buffer.subarray(0, 5).toString('latin1') === '%PDF-') return 'pdf';
  if (
    buffer.length > 4 &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    buffer[2] === 0x03 &&
    buffer[3] === 0x04
  )
    return 'docx';
  return null;
}

type Row = { id: string; fileName: string; data: Prisma.JsonValue; createdAt: Date };
const toDto = (row: Row): CvImport => ({
  id: row.id,
  fileName: row.fileName,
  data: row.data as unknown as CvData,
  createdAt: row.createdAt.toISOString(),
});

@Injectable()
export class ImportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly extractor: CvExtractor,
  ) {}

  async list(userId: string): Promise<CvImport[]> {
    const rows = await this.prisma.cvImport.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    return rows.map(toDto);
  }

  async create(userId: string, file: UploadedCv | undefined): Promise<CvImport> {
    if (!file?.buffer?.length)
      throw new BadRequestException('Choose a PDF or Word (.docx) file to upload.');
    const kind = detectKind(file.buffer);
    if (!kind) throw new BadRequestException('Only PDF and Word (.docx) files are supported.');

    const data = await this.extractor.extract(file.buffer, kind);
    const row = await this.prisma.cvImport.create({
      data: {
        userId,
        fileName: file.originalname.slice(0, 120) || 'CV',
        data: data as unknown as Prisma.InputJsonValue,
      },
    });
    return toDto(row);
  }

  async remove(userId: string, id: string): Promise<{ id: string }> {
    const { count } = await this.prisma.cvImport.deleteMany({ where: { id, userId } });
    if (count === 0) throw new NotFoundException('Saved details not found');
    return { id };
  }
}
