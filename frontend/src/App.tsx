import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Header } from './components/Header';
import { DocumentUpload } from './components/DocumentUpload';
import { DocumentList } from './components/DocumentList';
import { ChatPanel } from './components/ChatPanel';
import { getUserId } from './lib/userId';
import { getStatus, postQuery, uploadDocument, type ApiError } from './lib/api';
import type { ChatMessage, Document } from './types';

const POLL_MS = 2500;
const POLL_TIMEOUT_MS = 5 * 60 * 1000;

export default function App() {
  const userId = useMemo(() => getUserId(), []);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState(false);
  const [upstreamHealthy, setUpstreamHealthy] = useState<boolean | null>(null);
  const pollers = useRef(new Map<string, number>());

  // Health check on mount and every 30s
  useEffect(() => {
    let cancelled = false;
    async function ping() {
      try {
        const base = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
        const res = await fetch(`${base}/api/v1/health`);
        if (cancelled) return;
        if (!res.ok) {
          setUpstreamHealthy(false);
          return;
        }
        const body = (await res.json()) as { upstream?: { status?: string } };
        setUpstreamHealthy(body.upstream?.status === 'reachable');
      } catch {
        if (!cancelled) setUpstreamHealthy(false);
      }
    }
    void ping();
    const id = window.setInterval(ping, 30_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [userId]);

  const stopPolling = useCallback((fileId: string) => {
    const id = pollers.current.get(fileId);
    if (id) {
      window.clearInterval(id);
      pollers.current.delete(fileId);
    }
  }, []);

  const startPolling = useCallback(
    (fileId: string) => {
      const startedAt = Date.now();
      const id = window.setInterval(async () => {
        if (Date.now() - startedAt > POLL_TIMEOUT_MS) {
          stopPolling(fileId);
          setDocuments((docs) =>
            docs.map((d) =>
              d.fileId === fileId
                ? { ...d, status: 'failed', error: 'Indexing timed out' }
                : d,
            ),
          );
          return;
        }
        try {
          const status = await getStatus(fileId, userId);
          if (status.status === 'completed') {
            stopPolling(fileId);
            setDocuments((docs) =>
              docs.map((d) =>
                d.fileId === fileId
                  ? { ...d, status: 'completed', chunkCount: status.chunk_count }
                  : d,
              ),
            );
          }
        } catch {
          /* keep polling on transient errors */
        }
      }, POLL_MS);
      pollers.current.set(fileId, id);
    },
    [stopPolling, userId],
  );

  // Cleanup pollers on unmount
  useEffect(() => {
    const map = pollers.current;
    return () => {
      map.forEach((id) => window.clearInterval(id));
      map.clear();
    };
  }, []);

  const handleUpload = useCallback(
    async (file: File) => {
      const tempId = `tmp_${Date.now()}`;
      setDocuments((docs) => [
        {
          fileId: tempId,
          filename: file.name,
          sizeBytes: file.size,
          status: 'uploading',
          uploadedAt: Date.now(),
        },
        ...docs,
      ]);

      try {
        const res = await uploadDocument(file, userId);
        setDocuments((docs) =>
          docs.map((d) =>
            d.fileId === tempId ? { ...d, fileId: res.file_id, status: 'processing' } : d,
          ),
        );
        startPolling(res.file_id);
      } catch (e) {
        const err = e as ApiError;
        setDocuments((docs) =>
          docs.map((d) =>
            d.fileId === tempId
              ? { ...d, status: 'failed', error: err.message ?? 'Upload failed' }
              : d,
          ),
        );
        throw new Error(err.message ?? 'Upload failed');
      }
    },
    [startPolling, userId],
  );

  const ready = useMemo(
    () => documents.some((d) => d.status === 'completed'),
    [documents],
  );

  const handleSend = useCallback(
    async (text: string) => {
      const userMsg: ChatMessage = {
        id: `u_${Date.now()}`,
        role: 'user',
        text,
        timestamp: Date.now(),
      };
      setMessages((m) => [...m, userMsg]);
      setPending(true);
      try {
        const res = await postQuery(text, userId);
        setMessages((m) => [
          ...m,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            text: res.answer || 'No answer returned.',
            timestamp: Date.now(),
            error: res.status === 'error',
          },
        ]);
      } catch (e) {
        const err = e as ApiError;
        setMessages((m) => [
          ...m,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            text: err.message ?? 'Something went wrong contacting the assistant.',
            timestamp: Date.now(),
            error: true,
          },
        ]);
      } finally {
        setPending(false);
      }
    },
    [userId],
  );

  return (
    <div className="flex h-full flex-col">
      <Header upstreamHealthy={upstreamHealthy} />

      <main className="mx-auto flex w-full max-w-7xl flex-1 gap-6 overflow-hidden px-6 py-6">
        <aside className="panel flex w-80 shrink-0 flex-col gap-5 overflow-y-auto p-5">
          <section>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Add document
            </h2>
            <DocumentUpload onUpload={handleUpload} />
          </section>

          <section className="flex-1">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Library
              </h2>
              <span className="text-[11px] text-slate-500">
                {documents.length} {documents.length === 1 ? 'doc' : 'docs'}
              </span>
            </div>
            <DocumentList documents={documents} />
          </section>

          <section className="border-t border-white/5 pt-4 text-[11px] text-slate-500">
            <p>
              Session ID: <span className="font-mono text-slate-400">{userId}</span>
            </p>
            <p className="mt-1">
              Documents are isolated to this session and never shared with other users.
            </p>
          </section>
        </aside>

        <section className="panel flex flex-1 flex-col overflow-hidden">
          <ChatPanel messages={messages} ready={ready} pending={pending} onSend={handleSend} />
        </section>
      </main>
    </div>
  );
}
