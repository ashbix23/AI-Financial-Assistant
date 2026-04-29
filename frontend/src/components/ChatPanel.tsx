import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { SendIcon, TrendIcon, AlertIcon } from './Icons';
import { PromptSuggestions } from './PromptSuggestions';
import { formatTime } from '../lib/format';
import type { ChatMessage } from '../types';

type Props = {
  messages: ChatMessage[];
  ready: boolean;
  pending: boolean;
  onSend: (text: string) => void;
};

export function ChatPanel({ messages, ready, pending, onSend }: Props) {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, pending]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || !ready || pending) return;
    onSend(text);
    setInput('');
  }

  function onKey(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit(e);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6">
        {messages.length === 0 ? (
          <EmptyState ready={ready} onPick={(p) => onSend(p)} />
        ) : (
          <div className="mx-auto max-w-3xl space-y-5">
            {messages.map((m) => (
              <Message key={m.id} message={m} />
            ))}
            {pending && <TypingIndicator />}
          </div>
        )}
      </div>

      <form onSubmit={submit} className="border-t border-white/5 bg-ink-900/40 px-6 py-4">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-ink-800/60 p-2 transition focus-within:border-emerald-accent/40 focus-within:shadow-glow">
            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
              disabled={!ready || pending}
              placeholder={
                ready ? 'Ask about your financial documents...' : 'Upload a document to begin'
              }
              className="max-h-40 flex-1 resize-none bg-transparent px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none disabled:cursor-not-allowed"
            />
            <button
              type="submit"
              disabled={!ready || pending || !input.trim()}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-accent text-ink-950 transition hover:bg-emerald-accent/90 disabled:bg-slate-700 disabled:text-slate-500"
              aria-label="Send"
            >
              <SendIcon className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 px-2 text-[11px] text-slate-500">
            Answers are grounded in your uploaded documents and may be incomplete. Verify before
            making financial decisions.
          </p>
        </div>
      </form>
    </div>
  );
}

function Message({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[85%] gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
        {!isUser && (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-glow to-emerald-accent/60 text-ink-950">
            {message.error ? <AlertIcon className="h-4 w-4" /> : <TrendIcon className="h-4 w-4" />}
          </div>
        )}
        <div>
          <div
            className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              isUser
                ? 'bg-emerald-accent text-ink-950'
                : message.error
                  ? 'border border-rose-500/20 bg-rose-500/5 text-rose-200'
                  : 'border border-white/5 bg-ink-800/60 text-slate-100'
            }`}
          >
            {message.text}
          </div>
          <div
            className={`mt-1 px-1 text-[11px] text-slate-500 ${isUser ? 'text-right' : 'text-left'}`}
          >
            {formatTime(new Date(message.timestamp))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-glow to-emerald-accent/60 text-ink-950">
          <TrendIcon className="h-4 w-4" />
        </div>
        <div className="flex gap-1.5 rounded-2xl border border-white/5 bg-ink-800/60 px-4 py-3">
          <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
          <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
          <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
        </div>
      </div>
    </div>
  );
}

function EmptyState({ ready, onPick }: { ready: boolean; onPick: (p: string) => void }) {
  return (
    <div className="mx-auto flex h-full max-w-3xl flex-col justify-center">
      <div className="mb-6">
        <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-glow to-emerald-accent/40 shadow-glow">
          <TrendIcon className="h-6 w-6 text-ink-950" />
        </div>
        <h2 className="text-2xl font-semibold tracking-tight text-white">
          Ask about your financials
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          {ready
            ? 'Pick a starter prompt or write your own — answers cite your uploaded documents.'
            : 'Upload a 10-K, earnings report, or prospectus to start a conversation.'}
        </p>
      </div>
      <PromptSuggestions onPick={onPick} disabled={!ready} />
    </div>
  );
}
