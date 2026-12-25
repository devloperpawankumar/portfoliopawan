import { useEffect, useState } from 'react';
import { OWNER_KEY } from '../lib/track';
import { api, errorText } from './api';
import { Empty, Skeleton, useUi } from './ui';

type Period = 'day' | 'week' | 'month' | 'year';
interface Totals { views: number; visitors: number; cv: number; messages: number }
interface Row { name: string; count: number }
interface Report {
  period: Period;
  since: string;
  selected: { start: string; end: string; unfinished: boolean };
  totals: Totals;
  previous: Totals;
  series: (Totals & { start: string })[];
  pages: Row[];
  sources: Row[];
  devices: Row[];
}

const PERIODS: { id: Period; label: string; unit: string; range: string }[] = [
  { id: 'day', label: 'Daily', unit: 'day', range: 'Last 30 days' },
  { id: 'week', label: 'Weekly', unit: 'week', range: 'Last 12 weeks' },
  { id: 'month', label: 'Monthly', unit: 'month', range: 'Last 12 months' },
  { id: 'year', label: 'Yearly', unit: 'year', range: 'Last 5 years' },
];
const METRICS: { id: keyof Totals; label: string }[] = [
  { id: 'views', label: 'Page views' },
  { id: 'visitors', label: 'Visitors' },
  { id: 'cv', label: 'CV downloads' },
  { id: 'messages', label: 'Messages' },
];

const format = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });
const name = (period: Period, start: string) => {
  if (period === 'year') return start.slice(0, 4);
  if (period === 'month') return format(start, { month: 'short', year: 'numeric' });
  const day = format(start, { day: 'numeric', month: 'short', year: 'numeric' });
  return period === 'week' ? `Week of ${day}` : day;
};
const axisName = (period: Period, start: string) =>
  period === 'year' ? start.slice(0, 4)
    : period === 'month' ? format(start, { month: 'short' })
      : format(start, { day: 'numeric', month: 'short' });

const change = (now: number, before: number) => {
  if (!before) return now ? 'none before' : 'no change';
  const percent = Math.round(((now - before) / before) * 100);
  return percent === 0 ? 'no change' : `${percent > 0 ? '▲' : '▼'} ${Math.abs(percent)}%`;
};

function Chart({ report, metric, onSelect }: { report: Report; metric: keyof Totals; onSelect: (start: string) => void }) {
  const { series, period, selected } = report;
  const label = METRICS.find((m) => m.id === metric)!.label.toLowerCase();
  // A round number above the tallest bar, so the gridline values read easily.
  const top = Math.max(4, ...series.map((s) => s[metric]));
  const step = 10 ** Math.floor(Math.log10(top));
  const max = Math.ceil(top / step) * step;
  const every = Math.ceil(series.length / 6);

  return (
    <div className="flex gap-2">
      <div aria-hidden className="flex h-48 flex-col justify-between text-right text-xs text-muted">
        <span>{max}</span><span>0</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative flex h-48 items-end gap-0.5 border-b border-t border-line">
          {series.map((s, i) => (
            <button key={s.start} type="button" onClick={() => onSelect(s.start)} aria-pressed={s.start === selected.start}
              aria-label={`${name(period, s.start)}: ${s[metric]} ${label}`}
              className={`group relative flex h-full min-w-0 flex-1 items-end justify-center rounded-t ${s.start === selected.start ? 'bg-line/50' : 'hover:bg-line/30'}`}>
              <span className="w-full max-w-[28px] rounded-t bg-accent" style={{ height: `${(s[metric] / max) * 100}%`, minHeight: s[metric] ? 2 : 0 }} />
              <span className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-lg border border-line bg-surface px-2 py-1 text-xs shadow-lift group-hover:block group-focus-visible:block ${i < series.length / 2 ? 'left-0' : 'right-0'}`}>
                <strong>{s[metric]}</strong> {label} · {name(period, s.start)}
              </span>
            </button>
          ))}
        </div>
        <div aria-hidden className="mt-1 flex gap-0.5 text-xs text-muted">
          {series.map((s, i) => (
            <span key={s.start} className="relative h-4 min-w-0 flex-1">
              {(series.length - 1 - i) % every === 0 && <span className="absolute right-0 whitespace-nowrap">{axisName(period, s.start)}</span>}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Breakdown({ title, rows }: { title: string; rows: Row[] }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <section className="card p-5">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {rows.length === 0 ? <p className="text-sm text-muted">No visits in this period.</p> : (
        <ul className="space-y-3 text-sm">
          {rows.map((r) => (
            <li key={r.name}>
              <span className="flex justify-between gap-3"><span className="truncate">{r.name}</span><span className="text-muted">{r.count}</span></span>
              <span aria-hidden className="mt-1 block h-1.5 rounded-full bg-accent" style={{ width: `${(r.count / max) * 100}%` }} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const Analytics = () => {
  const { toast } = useUi();
  const [period, setPeriod] = useState<Period>('day');
  const [at, setAt] = useState('');
  const [metric, setMetric] = useState<keyof Totals>('views');
  const [report, setReport] = useState<Report | null>(null);
  const [countMe, setCountMe] = useState(() => !localStorage.getItem(OWNER_KEY));

  useEffect(() => {
    let stale = false;
    api.get('/analytics', { params: { period, at } }).then(
      (r) => { if (!stale) setReport(r.data); },
      (err) => toast(errorText(err), true),
    );
    return () => { stale = true; };
  }, [period, at, toast]);

  const toggleCountMe = (count: boolean) => {
    // "0" records a choice to be counted, so signing in again does not undo it.
    localStorage.setItem(OWNER_KEY, count ? '' : '1');
    setCountMe(count);
  };

  if (!report) return <Skeleton rows={6} />;
  const info = PERIODS.find((p) => p.id === report.period)!;
  const { selected, totals, previous } = report;
  const tab = (active: boolean) => `rounded-lg border px-3 py-1.5 text-sm ${active ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted'}`;

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Report type" className="flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <button key={p.id} type="button" aria-pressed={period === p.id} className={tab(period === p.id)} onClick={() => { setPeriod(p.id); setAt(''); }}>{p.label}</button>
        ))}
      </div>

      {!report.since && <Empty>No visits recorded yet. Counting starts once this version of your site is live.</Empty>}

      <section aria-label="Totals">
        <h2 className="mb-1 font-semibold">{name(report.period, selected.start)}{selected.unfinished && <span className="font-normal text-muted"> (so far)</span>}</h2>
        <p className="mb-3 text-xs text-muted">Compared with the {info.unit} before{selected.unfinished && report.period !== 'day' ? ', up to the same point' : ''}.</p>
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {METRICS.map((m) => (
            <li key={m.id} className="card p-4">
              <span className="text-sm text-muted">{m.label}</span>
              <span className="mt-1 block font-display text-3xl font-semibold">{totals[m.id]}</span>
              <span className="text-xs text-muted">{change(totals[m.id], previous[m.id])}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-5">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">{info.range}</h2>
          <div role="group" aria-label="Chart shows" className="flex flex-wrap gap-2">
            {METRICS.map((m) => (
              <button key={m.id} type="button" aria-pressed={metric === m.id} className={tab(metric === m.id)} onClick={() => setMetric(m.id)}>{m.label}</button>
            ))}
          </div>
        </div>
        <Chart report={report} metric={metric} onSelect={setAt} />
        <p className="mt-3 text-xs text-muted">Select a bar to see that {info.unit} in detail.</p>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <Breakdown title="Most viewed pages" rows={report.pages} />
        <Breakdown title="Where visitors came from" rows={report.sources} />
        <Breakdown title="Devices" rows={report.devices} />
      </div>

      <section className="card p-5">
        <h2 className="mb-3 font-semibold">{info.label} report</h2>
        <div className="max-h-96 overflow-auto">
          <table className="w-full min-w-[28rem] text-sm">
            <thead className="sticky top-0 bg-surface text-left text-muted">
              <tr><th className="py-2 font-medium">Period</th>{METRICS.map((m) => <th key={m.id} className="py-2 pl-3 text-right font-medium">{m.label}</th>)}</tr>
            </thead>
            <tbody>
              {[...report.series].reverse().map((s) => (
                <tr key={s.start} className={`border-t border-line ${s.start === selected.start ? 'bg-line/40' : ''}`}>
                  <td className="py-2"><button type="button" className="text-left hover:text-accent" onClick={() => setAt(s.start)}>{name(report.period, s.start)}</button></td>
                  {METRICS.map((m) => <td key={m.id} className="py-2 pl-3 text-right tabular-nums">{s[m.id]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="space-y-2 text-xs text-muted">
        <label className="flex items-center gap-2 text-sm text-fg">
          <input type="checkbox" checked={countMe} onChange={(e) => toggleCountMe(e.target.checked)} /> Count visits from this browser (turn on only to test)
        </label>
        <p>Visitors are counted once per day, so a week or month adds up its daily visitors. No cookies are used and no IP addresses are stored. Bots and browsers that ask not to be tracked are left out.</p>
      </div>
    </div>
  );
};

export default Analytics;
