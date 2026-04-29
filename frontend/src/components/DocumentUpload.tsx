import { useRef, useState, type DragEvent, type ChangeEvent } from 'react';
import { UploadIcon, FileIcon } from './Icons';
import { formatBytes } from '../lib/format';

type Props = {
  onUpload: (file: File) => Promise<void>;
};

const ALLOWED = ['.pdf', '.txt', '.html'];
const MAX_BYTES = 50 * 1024 * 1024;

export function DocumentUpload({ onUpload }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function validate(file: File): string | null {
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!ALLOWED.includes(ext)) return `Unsupported type. Use ${ALLOWED.join(', ')}`;
    if (file.size > MAX_BYTES) return `File exceeds ${formatBytes(MAX_BYTES)}`;
    return null;
  }

  async function handle(file: File) {
    setError(null);
    const err = validate(file);
    if (err) {
      setError(err);
      return;
    }
    setBusy(true);
    try {
      await onUpload(file);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) void handle(file);
  }

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) void handle(file);
  }

  return (
    <div>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`group flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed p-6 transition ${
          dragOver
            ? 'border-emerald-accent/70 bg-emerald-accent/5'
            : 'border-white/10 hover:border-emerald-accent/40 hover:bg-white/[0.02]'
        }`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-accent/10 text-emerald-accent">
          {busy ? (
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-accent/30 border-t-emerald-accent" />
          ) : (
            <UploadIcon className="h-5 w-5" />
          )}
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-white">
            {busy ? 'Uploading...' : 'Upload a financial document'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            10-Ks, earnings reports, prospectuses — PDF, TXT, or HTML
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.txt,.html"
          className="hidden"
          onChange={onChange}
          disabled={busy}
        />
      </label>

      {error && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-xs text-rose-300">
          <FileIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
