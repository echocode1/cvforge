import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { importsService } from '../services/imports.service';
import { queryKeys } from '../query-keys';

/** Details extracted from the user's uploaded CVs (newest first). */
export function useImports() {
  return useQuery({ queryKey: queryKeys.imports, queryFn: importsService.list });
}

export function useUploadCv() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => importsService.upload(file),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.imports }),
  });
}

export function useDeleteImport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => importsService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.imports }),
  });
}
