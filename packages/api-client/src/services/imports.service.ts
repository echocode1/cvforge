import type { ApiResponse, CvImport } from '@cvforge/types';
import { getHttp } from '../http';

/** Reading a CV with AI can take a while, so uploads get a longer timeout than other calls. */
const UPLOAD_TIMEOUT_MS = 90_000;

export const importsService = {
  async list(): Promise<CvImport[]> {
    const { data } = await getHttp().get<ApiResponse<CvImport[]>>('/imports');
    return data.data;
  },
  async upload(file: File): Promise<CvImport> {
    const form = new FormData();
    form.append('file', file);
    // The shared client defaults to JSON, and axios would turn the form into JSON too. Naming
    // multipart here keeps the file as a file; the browser then adds the boundary itself.
    const { data } = await getHttp().post<ApiResponse<CvImport>>('/imports', form, {
      timeout: UPLOAD_TIMEOUT_MS,
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },
  async remove(id: string): Promise<{ id: string }> {
    const { data } = await getHttp().delete<ApiResponse<{ id: string }>>(`/imports/${id}`);
    return data.data;
  },
};
