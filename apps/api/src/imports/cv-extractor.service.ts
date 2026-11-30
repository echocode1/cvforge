import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import * as mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';
import type { CvData } from '@cvforge/types';
import { normalizeCvData } from './normalize';
import { parseCvText } from './parse-cv-text';

export type CvFileKind = 'pdf' | 'docx';

/** Extracts text on this server, then uses local rules to map it into the CV data shape. */
@Injectable()
export class CvExtractor {
  async extract(file: Buffer, kind: CvFileKind): Promise<CvData> {
    const text = kind === 'pdf' ? await this.pdfText(file) : await this.docxText(file);
    if (!text.trim()) {
      throw new UnprocessableEntityException(
        'No selectable text was found. Scanned PDFs need OCR; try a text-based PDF or Word file.',
      );
    }
    return normalizeCvData(parseCvText(text));
  }

  private async pdfText(file: Buffer): Promise<string> {
    const parser = new PDFParse({ data: file });
    try {
      return (await parser.getText()).text;
    } catch {
      throw new UnprocessableEntityException('We could not read this PDF. Try another PDF file.');
    } finally {
      await parser.destroy();
    }
  }

  private async docxText(file: Buffer): Promise<string> {
    try {
      return (await mammoth.extractRawText({ buffer: file })).value;
    } catch {
      throw new UnprocessableEntityException('We could not open this Word file. Is it a .docx?');
    }
  }
}
