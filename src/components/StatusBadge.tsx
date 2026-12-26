import { getSeverityStyle, getStatusStyle } from '../lib/format';
import type { ComplaintSeverity, ComplaintStatus } from '../types';

export function StatusBadge({ status }: { status: ComplaintStatus }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-[0.78rem] font-semibold leading-none ${getStatusStyle(status)}`}
    >
      {status}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: ComplaintSeverity }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-[6px] px-2.5 py-1 text-[0.76rem] font-semibold leading-none ${getSeverityStyle(severity)}`}
    >
      {severity}
    </span>
  );
}
