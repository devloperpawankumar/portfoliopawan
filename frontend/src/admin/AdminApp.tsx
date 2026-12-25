import { useEffect, useState } from 'react';
import { ExternalLink, LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../lib/theme';
import { OWNER_KEY } from '../lib/track';
import Account from './Account';
import Analytics from './Analytics';
import { api, errorText, onSignedOut, setCsrf, type Schema } from './api';
import ItemsView from './ItemsView';
import MediaLibrary from './MediaLibrary';
import MessagesView from './MessagesView';
import Overview from './Overview';
import SettingsView from './SettingsView';
import { Skeleton, UiProvider, useUi } from './ui';

interface Session { email: string; csrf: string }

function Login({ onSignedIn }: { onSignedIn: (s: Session) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onSignedIn((await api.post('/login', { email, password })).data);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-8">
        <div>
          <p className="eyebrow mb-1">Portfolio</p>
          <h1 className="text-2xl font-semibold">Admin sign in</h1>
        </div>
        <label className="block text-sm font-medium">Email
          <input className="field mt-1.5 font-normal" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block text-sm font-medium">Password
          <input className="field mt-1.5 font-normal" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button disabled={busy} className="btn-primary w-full">{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
    </main>
  );
}

function Dashboard({ session, onSignOut }: { session: Session; onSignOut: () => void }) {
  const { toast, confirm, dirty } = useUi();
  const { dark, toggle } = useTheme();
  const [schema, setSchema] = useState<Schema | null>(null);
  const [open, setOpen] = useState(false);
  const view = useLocation().pathname.split('/')[2] || 'overview';
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/schema').then((r) => setSchema(r.data), (err) => toast(errorText(err), true));
  }, [toast]);

  const go = async (key: string) => {
    if (dirty.current && !(await confirm('Leave without saving?', undefined, 'Leave'))) return;
    dirty.current = false;
    setOpen(false);
    navigate(`/admin/${key}`);
    window.scrollTo(0, 0);
  };

  if (!schema) return <div className="mx-auto max-w-3xl p-8"><Skeleton rows={6} /></div>;

  const collections = Object.entries(schema.collections);
  const groups = [
    { title: '', items: [{ key: 'overview', label: 'Overview' }, { key: 'analytics', label: 'Analytics' }, { key: 'messages', label: 'Messages' }] },
    ...[...new Set(collections.map(([, c]) => c.group))].map((group) => ({
      title: group, items: collections.filter(([, c]) => c.group === group).map(([key, c]) => ({ key, label: c.label })),
    })),
    { title: 'Site', items: [{ key: 'media', label: 'Media library' }, { key: 'settings', label: 'Settings' }, { key: 'account', label: 'Account' }] },
  ];
  const label = groups.flatMap((g) => g.items).find((i) => i.key === view)?.label;

  const side = 'flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-sm';

  return (
    <div className="min-h-screen md:flex">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface px-4 py-3 md:hidden">
        <p className="font-display font-semibold">Admin</p>
        <button onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} className="p-1">{open ? <X /> : <Menu />}</button>
      </header>
      <aside className={`${open ? 'block' : 'hidden'} border-r border-line bg-surface md:sticky md:top-0 md:block md:h-screen md:w-60 md:shrink-0 md:overflow-y-auto`}>
        <p className="hidden px-6 pt-5 font-display text-lg font-semibold md:block">Portfolio admin</p>
        <nav aria-label="Admin" className="space-y-4 p-3">
          {groups.map((group) => (
            <div key={group.title}>
              {group.title && <p className="px-3 pb-1 font-mono text-[11px] uppercase tracking-widest text-muted">{group.title}</p>}
              {group.items.map((item) => (
                <button key={item.key} onClick={() => go(item.key)} aria-current={view === item.key ? 'page' : undefined}
                  className={`${side} ${view === item.key ? 'bg-accent/10 font-medium text-accent' : 'hover:bg-line/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          ))}
          <div className="border-t border-line pt-3">
            <a href="/" target="_blank" rel="noopener noreferrer" className={`${side} hover:bg-line/50`}><ExternalLink className="h-4 w-4" /> View site</a>
            <button onClick={toggle} className={`${side} hover:bg-line/50`}>{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />} {dark ? 'Light' : 'Dark'} theme</button>
            <button onClick={onSignOut} className={`${side} hover:bg-line/50`}><LogOut className="h-4 w-4" /> Sign out</button>
          </div>
        </nav>
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-8">
        <div className="mx-auto max-w-5xl">
          <h1 className="mb-6 text-2xl font-semibold">{label ?? 'Not found'}</h1>
          {view === 'overview' ? <Overview schema={schema} />
            : view === 'analytics' ? <Analytics />
            : view === 'messages' ? <MessagesView />
            : view === 'media' ? <MediaLibrary />
            : view === 'settings' ? <SettingsView groups={schema.settings} />
            : view === 'account' ? <Account email={session.email} />
            : schema.collections[view] ? <ItemsView key={view} type={view} collection={schema.collections[view]} />
            : <p className="text-muted">That page does not exist.</p>}
        </div>
      </main>
    </div>
  );
}

function Admin() {
  // undefined while checking, null when signed out.
  const [session, setSession] = useState<Session | null>();
  const { toast } = useUi();

  const signedIn = (next: Session | null) => {
    setCsrf(next?.csrf ?? '');
    if (next && localStorage.getItem(OWNER_KEY) === null) localStorage.setItem(OWNER_KEY, '1');
    setSession(next);
  };

  useEffect(() => {
    document.title = 'Portfolio admin';
    api.get('/me').then((r) => signedIn(r.data), (err) => {
      if (err.response?.status !== 401) toast(errorText(err), true);
      signedIn(null);
    });
    return onSignedOut(() => signedIn(null));
  }, [toast]);

  if (session === undefined) return <div className="mx-auto max-w-sm p-8"><Skeleton /></div>;
  if (!session) return <Login onSignedIn={signedIn} />;

  const signOut = async () => {
    try {
      await api.post('/logout');
      signedIn(null);
    } catch (err) {
      toast(errorText(err), true);
    }
  };
  return <Dashboard session={session} onSignOut={signOut} />;
}

export default function AdminApp() {
  return (
    <UiProvider>
      <Admin />
    </UiProvider>
  );
}
