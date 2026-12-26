import type { ComplaintSeverity, ComplaintStatus } from '../types';

export function formatDate(isoStr: string | undefined): string {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(isoStr: string | undefined): string {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getStatusHex(status: ComplaintStatus): string {
  switch (status) {
    case 'Submitted':
      return '#2563EB';
    case 'Verified':
      return '#7C3AED';
    case 'Acknowledged':
      return '#0D9488';
    case 'In Progress':
      return '#D97706';
    case 'Resolved':
      return '#16A34A';
    case 'Rejected':
      return '#DC2626';
    default:
      return '#2563EB';
  }
}

export function getStatusStyle(status: ComplaintStatus): string {
  switch (status) {
    case 'Submitted':
      return 'bg-[#DBEAFE] text-[#1D4ED8] border-[#93C5FD]';
    case 'Verified':
      return 'bg-[#EDE9FE] text-[#6D28D9] border-[#C4B5FD]';
    case 'Acknowledged':
      return 'bg-[#CCFBF1] text-[#0F766E] border-[#5EEAD4]';
    case 'In Progress':
      return 'bg-[#FEF3C7] text-[#B45309] border-[#FCD34D]';
    case 'Resolved':
      return 'bg-[#DCFCE7] text-[#15803D] border-[#86EFAC]';
    case 'Rejected':
      return 'bg-[#FEE2E2] text-[#B91C1C] border-[#FCA5A5]';
    default:
      return 'bg-[#DBEAFE] text-[#1D4ED8] border-[#93C5FD]';
  }
}

export function getSeverityStyle(severity: ComplaintSeverity): string {
  switch (severity) {
    case 'Low':
      return 'bg-[#F1F5F9] text-[#334155]';
    case 'Medium':
      return 'bg-[#FEF3C7] text-[#92400E]';
    case 'High':
      return 'bg-[#FFEDD5] text-[#C2410C]';
    case 'Critical':
      return 'bg-[#FEE2E2] text-[#B91C1C]';
    default:
      return 'bg-[#F1F5F9] text-[#334155]';
  }
}

export function getSeverityTextColor(severity: ComplaintSeverity): string {
  switch (severity) {
    case 'Low':
      return '#475569';
    case 'Medium':
      return '#B45309';
    case 'High':
      return '#C2410C';
    case 'Critical':
      return '#B91C1C';
    default:
      return '#475569';
  }
}
