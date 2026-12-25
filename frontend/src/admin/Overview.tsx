import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api, errorText, type Message, type Schema } from './api';
import { Skeleton, useUi } from './ui';

interface Data {
  counts: Record<string, { total: number; published: number }>;
  messages: { total: number; unread: number; latest: Message[] };
  activity: { id: string; action: string; type: string; title: string; createdAt: string }[];
  issues: { text: string; view: string }[];
}

const Overview = ({ schema }: { schema: Schema }) => {
  const { toast } = useUi();
  const [data, setData] = useState<Data | null>(null);

  useEffect(() => {
    api.get('/overview').then((r) => setData(r.data), (err) => toast(errorText(err), true));
  }, [toast]);

  if (!data) return <Skeleton rows={6} />;

  const stats = [
    { label: 'Projects', value: data.counts.projects.total, view: 'projects' },
    { label: 'Published articles', value: data.counts.posts.published, view: 'posts' },
    { label: 'Testimonials', value: data.counts.testimonials.total, view: 'testimonials' },
    { label: 'Messages', value: data.messages.total, note: `${data.messages.unread} unread`, view: 'messages' },
  ];
  const name = (type: string) => schema.collections[type]?.label ?? type;

  return (
    <div className="space-y-6">
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <li key={s.label}>
            <Link to={`/admin/${s.view}`} className="card card-hover block p-5">
              <span className="text-sm text-muted">{s.label}</span>
              <span className="mt-1 block font-display text-3xl font-semibold">{s.value}</span>
              <span className="text-xs text-muted">{s.note ?? '\u00a0'}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 font-semibold">Needs attention</h2>
          {data.issues.length === 0 ? <p className="text-sm text-muted">Everything looks complete.</p> : (
            <ul className="space-y-2">
              {data.issues.slice(0, 8).map((i) => (
                <li key={i.text}><Link to={`/admin/${i.view}`} className="flex gap-2 text-sm hover:text-accent"><AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" /> {i.text}</Link></li>
              ))}
            </ul>
          )}
        </section>
        <section className="card p-5">
          <h2 className="mb-3 font-semibold">Recent activity</h2>
          {data.activity.length === 0 ? <p className="text-sm text-muted">No changes yet.</p> : (
            <ul className="space-y-2 text-sm">
              {data.activity.map((a) => (
                <li key={a.id} className="flex justify-between gap-3">
                  <span className="truncate">{a.title} <span className="text-muted">· {a.action}</span></span>
                  <time className="shrink-0 text-xs text-muted" dateTime={a.createdAt}>{new Date(a.createdAt).toLocaleDateString()}</time>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card p-5">
        <h2 className="mb-3 font-semibold">Content</h2>
        <ul className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(data.counts).map(([type, c]) => (
            <li key={type}><Link to={`/admin/${type}`} className="flex justify-between hover:text-accent"><span>{name(type)}</span><span className="text-muted">{c.published} / {c.total}</span></Link></li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted">Visible / total</p>
      </section>
    </div>
  );
};

export default Overview;
