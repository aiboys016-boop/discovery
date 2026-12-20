import React from 'react';
import { statusTone } from '../../utils/adminFormat';

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide border ${statusTone(status)}`}
    >
      {String(status || '—').replace(/_/g, ' ')}
    </span>
  );
}
