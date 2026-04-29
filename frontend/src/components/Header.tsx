import { TrendIcon, ShieldIcon } from './Icons';

type Props = {
  upstreamHealthy: boolean | null;
};

export function Header({ upstreamHealthy }: Props) {
  const dotColor =
    upstreamHealthy === null
      ? 'bg-slate-500'
      : upstreamHealthy
        ? 'bg-emerald-accent shadow-[0_0_8px_rgba(52,211,153,0.7)]'
        : 'bg-rose-500';
  const label =
    upstreamHealthy === null ? 'checking...' : upstreamHealthy ? 'systems online' : 'gateway offline';

  return (
    <header className="border-b border-white/5 bg-ink-900/40 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-glow to-emerald-accent/60 shadow-glow">
            <TrendIcon className="h-5 w-5 text-ink-950" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-white">
              Financial Assistant
            </h1>
            <p className="text-xs text-slate-400">
              AI-powered insights, grounded in your documents
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 text-xs text-slate-400 sm:flex">
            <ShieldIcon className="h-4 w-4 text-emerald-accent/70" />
            <span>Multi-tenant isolation</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-white/5 bg-ink-800/60 px-3 py-1">
            <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
            <span className="text-xs font-medium text-slate-300">{label}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
