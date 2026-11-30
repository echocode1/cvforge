'use client';

import { useId, useState, type DragEvent } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { Upload } from 'lucide-react';
import { brand } from '../theme/theme';

/** Click-or-drop file picker. It only hands the chosen file back; checking it is the caller's job. */
export function FileDropzone({
  accept,
  title,
  hint,
  disabled,
  onFile,
}: {
  /** Passed to the file input, e.g. ".pdf,.docx". */
  accept: string;
  title: string;
  hint?: string;
  disabled?: boolean;
  onFile: (file: File) => void;
}) {
  const id = useId();
  const [over, setOver] = useState(false);

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    const file = event.dataTransfer.files[0];
    if (file && !disabled) onFile(file);
  };

  return (
    <Box
      component="label"
      htmlFor={id}
      onDragOver={(e: DragEvent) => {
        e.preventDefault();
        if (!disabled) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      sx={{
        display: 'grid',
        justifyItems: 'center',
        gap: 1,
        p: { xs: 3, md: 5 },
        textAlign: 'center',
        border: `1.5px dashed ${over ? brand.cobalt : alpha(brand.muted, 0.4)}`,
        borderRadius: 4,
        bgcolor: over ? alpha(brand.cobalt, 0.06) : '#fff',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        transition: 'border-color .15s ease, background-color .15s ease',
        '&:hover': disabled ? undefined : { borderColor: alpha(brand.cobalt, 0.6) },
        '&:focus-within': { outline: `2px solid ${brand.cobalt}`, outlineOffset: 2 },
      }}
    >
      <input
        id={id}
        type="file"
        accept={accept}
        disabled={disabled}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) onFile(file);
        }}
        style={{ position: 'absolute', width: 1, height: 1, opacity: 0, overflow: 'hidden' }}
      />
      <Box
        sx={{
          display: 'grid',
          placeItems: 'center',
          width: 48,
          height: 48,
          borderRadius: '14px',
          bgcolor: alpha(brand.cobalt, 0.1),
          color: brand.cobalt,
        }}
        aria-hidden
      >
        <Upload size={22} />
      </Box>
      <Typography variant="h5" component="span">
        {title}
      </Typography>
      {hint && (
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420 }}>
          {hint}
        </Typography>
      )}
    </Box>
  );
}
