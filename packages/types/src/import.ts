import type { CvData } from './cv';

/** Details extracted from an uploaded CV. They can fill any template, any time. */
export interface CvImport {
  id: string;
  fileName: string;
  data: CvData;
  createdAt: string;
}
