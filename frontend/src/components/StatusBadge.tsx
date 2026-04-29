import { CheckIcon, ClockIcon, AlertIcon } from './Icons';
import type { DocStatus } from '../types';

const styles: Record<DocStatus, { cls: string; label: string; Icon: typeof CheckIcon }> = {
  uploading: {
    cls: 'bg-sky-500/10 text-sky-300 border border-sky-500/20',
    label: 'Uploading',
    Icon: ClockIcon,
  },
  processing: {
    cls: 'bg-amber-500/10 text-amber-300 border border-amber-500/20',
    label: 'Indexing',
    Icon: ClockIcon,
  },
  completed: {
    cls: 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20',
    label: 'Ready',
    Icon: CheckIcon,
  },
  failed: {
    cls: 'bg-rose-500/10 text-rose-300 border border-rose-500/20',
    label: 'Failed',
    Icon: AlertIcon,
  },
};

export function StatusBadge({ status }: { status: DocStatus }) {
  const { cls, label, Icon } = styles[status];
  const animate = status === 'processing' || status === 'uploading' ? 'animate-pulse' : '';
  return (
    <span className={`pill ${cls} ${animate}`}>
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}
