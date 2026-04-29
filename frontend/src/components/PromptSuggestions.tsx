import { SparkleIcon } from './Icons';

const SUGGESTIONS = [
  {
    title: 'Summarize the latest quarter',
    body: 'Give me the key revenue, margin, and guidance numbers from the most recent earnings.',
  },
  {
    title: 'Top financial risks',
    body: 'What are the most material risk factors disclosed in this filing?',
  },
  {
    title: 'Compare year-over-year',
    body: 'How did operating expenses change vs. the prior year, and what drove the difference?',
  },
  {
    title: 'Cash position & runway',
    body: 'Summarize cash, equivalents, debt, and any commentary on liquidity.',
  },
];

type Props = {
  onPick: (prompt: string) => void;
  disabled: boolean;
};

export function PromptSuggestions({ onPick, disabled }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {SUGGESTIONS.map((s) => (
        <button
          key={s.title}
          disabled={disabled}
          onClick={() => onPick(s.body)}
          className="group rounded-xl border border-white/5 bg-ink-800/40 p-4 text-left transition hover:border-emerald-accent/30 hover:bg-ink-800/70 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <div className="mb-2 flex items-center gap-2 text-emerald-accent/70 group-hover:text-emerald-accent">
            <SparkleIcon className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-wide">{s.title}</span>
          </div>
          <p className="text-sm text-slate-300">{s.body}</p>
        </button>
      ))}
    </div>
  );
}
