import { FileIcon } from './Icons';
import { StatusBadge } from './StatusBadge';
import { formatBytes } from '../lib/format';
import type { Document } from '../types';

type Props = {
  documents: Document[];
};

export function DocumentList({ documents }: Props) {
  if (documents.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-white/5 px-4 py-6 text-center">
        <p className="text-xs text-slate-500">No documents yet</p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {documents.map((doc) => (
        <li
          key={doc.fileId}
          className="flex items-center gap-3 rounded-xl border border-white/5 bg-ink-800/50 px-3 py-2.5"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-700/60 text-slate-300">
            <FileIcon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-100" title={doc.filename}>
              {doc.filename}
            </p>
            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
              <span>{formatBytes(doc.sizeBytes)}</span>
              {doc.chunkCount !== undefined && doc.chunkCount > 0 && (
                <>
                  <span>·</span>
                  <span>{doc.chunkCount} chunks</span>
                </>
              )}
            </div>
          </div>
          <StatusBadge status={doc.status} />
        </li>
      ))}
    </ul>
  );
}
