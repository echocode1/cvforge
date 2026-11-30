'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Snackbar from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';
import {
  ApiRequestError,
  useCreateCv,
  useDeleteImport,
  useImports,
  useUploadCv,
} from '@cvforge/api-client';
import { TEMPLATE_IDS, type CvImport, type TemplateId } from '@cvforge/types';
import {
  FileDropzone,
  RevealGroup,
  RevealItem,
  TEMPLATE_DESCRIPTIONS,
  TEMPLATE_LABELS,
  TemplateChoiceCard,
} from '@cvforge/ui';
import { ExtractingSkeleton } from './ExtractingSkeleton';
import { ImportSummary } from './ImportSummary';
import { SavedDetails } from './SavedDetails';

const MAX_BYTES = 5 * 1024 * 1024;
const GRID = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))',
  gap: 2,
} as const;

function checkFile(file: File): string | null {
  if (!/\.(pdf|docx)$/i.test(file.name)) return 'Only PDF and Word (.docx) files are supported.';
  if (file.size > MAX_BYTES) return 'That file is larger than 5 MB.';
  if (file.size === 0) return 'That file is empty.';
  return null;
}

/** The rate limiter's own message is technical; our daily-limit message is already plain English. */
function friendly(error: unknown): string {
  if (error instanceof ApiRequestError) {
    if (error.statusCode === 429 && error.message.startsWith('ThrottlerException'))
      return 'Too many attempts. Wait a minute, then try again.';
    return error.message;
  }
  return 'Could not upload your CV. Check your connection and try again.';
}

export function UploadPage() {
  const router = useRouter();
  const upload = useUploadCv();
  const create = useCreateCv();
  const remove = useDeleteImport();
  const { data: saved } = useImports();

  const [current, setCurrent] = useState<CvImport | null>(null);
  const [problem, setProblem] = useState('');
  const [active, setActive] = useState<TemplateId | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const onFile = (file: File) => {
    const bad = checkFile(file);
    setProblem(bad ?? '');
    if (bad) return;
    upload.mutate(file, { onSuccess: (item) => setCurrent(item) });
  };

  const useTemplate = (item: CvImport, templateId: TemplateId) => {
    setActive(templateId);
    create.mutate(
      {
        title: `${item.data.basics.name || 'My'} CV (${TEMPLATE_LABELS[templateId]})`,
        templateId,
        data: item.data,
      },
      { onSuccess: (cv) => router.push(`/cvs/${cv.id}`), onError: () => setActive(null) },
    );
  };

  const message = problem || (upload.isError ? friendly(upload.error) : '');

  return (
    <Box sx={{ display: 'grid', gap: 2.5 }}>
      <Typography color="text.secondary" sx={{ maxWidth: 680, textWrap: 'balance' }}>
        Upload a CV and your server extracts its text locally, then organizes common sections like
        contact details, experience, education and skills. Check the result before choosing a
        template.
      </Typography>
      {message && (
        <Alert severity="error" role="alert">
          {message}
        </Alert>
      )}
      {create.isError && (
        <Alert severity="error" role="alert">
          Could not create the CV. Check your connection and try again.
        </Alert>
      )}

      {upload.isPending ? (
        <ExtractingSkeleton />
      ) : current ? (
        <>
          <ImportSummary item={current} onReset={() => setCurrent(null)} />
          <Typography variant="h5" component="h2">
            Pick a template
          </Typography>
          <RevealGroup stagger={0.08} sx={GRID}>
            {TEMPLATE_IDS.map((id) => (
              <RevealItem key={id}>
                <TemplateChoiceCard
                  name={TEMPLATE_LABELS[id]}
                  description={TEMPLATE_DESCRIPTIONS[id]}
                  templateId={id}
                  data={current.data}
                  busy={create.isPending && active === id}
                  disabled={create.isPending}
                  onUse={() => useTemplate(current, id)}
                />
              </RevealItem>
            ))}
          </RevealGroup>
        </>
      ) : (
        <>
          <Box sx={{ maxWidth: 720 }}>
            <FileDropzone
              accept=".pdf,.docx"
              title="Choose a CV, or drop it here"
              hint="PDF or Word (.docx), up to 5 MB. Your server reads the text locally and keeps only the details it finds, not your file. Scanned PDFs need OCR and are not supported yet."
              onFile={onFile}
            />
          </Box>
          {saved && saved.length > 0 && (
            <Box sx={{ maxWidth: 720 }}>
              <SavedDetails
                items={saved}
                busy={remove.isPending}
                onUse={setCurrent}
                onDelete={(item) =>
                  remove.mutate(item.id, { onSuccess: () => setNotice('Saved details deleted') })
                }
              />
            </Box>
          )}
        </>
      )}
      <Snackbar
        open={notice !== null}
        autoHideDuration={2800}
        onClose={() => setNotice(null)}
        message={notice}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}
