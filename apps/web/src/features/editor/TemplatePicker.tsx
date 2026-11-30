'use client';

import MenuItem from '@mui/material/MenuItem';
import SvgIcon, { type SvgIconProps } from '@mui/material/SvgIcon';
import TextField from '@mui/material/TextField';
import { TEMPLATE_IDS, type TemplateId } from '@cvforge/types';
import { TEMPLATE_LABELS } from '@cvforge/ui';

function ChevronIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path
        d="M7 10l5 5 5-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </SvgIcon>
  );
}

/** Dropdown template switcher. Scales to any number of templates, unlike a row of buttons. */
export function TemplatePicker({
  value,
  onChange,
}: {
  value: TemplateId;
  onChange: (next: TemplateId) => void;
}) {
  return (
    <TextField
      select
      size="small"
      label="Template"
      value={value}
      onChange={(e) => onChange(e.target.value as TemplateId)}
      sx={{ minWidth: 170 }}
      slotProps={{ select: { IconComponent: ChevronIcon } }}
    >
      {TEMPLATE_IDS.map((id) => (
        <MenuItem key={id} value={id}>
          {TEMPLATE_LABELS[id]}
        </MenuItem>
      ))}
    </TextField>
  );
}
