import { useEffect, useState } from 'react';
import { ExternalLink, LogOut } from 'lucide-react';
import { api, errorText, getToken, onSignedOut, setToken, type Schema } from './api';
import { input } from './Fields';
import ItemsView from './ItemsView';
import MessagesView from './MessagesView';
import SettingsView from './SettingsView';

function Login({ onSignedIn }: { onSignedIn: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      setToken((await api.post('/login', { email, password })).data.token);
      onSignedIn();
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-white/5 border border-white/10 rounded-2xl p-8 space-y-4">
        <h1 className="text-2xl font-bold">Portfolio admin</h1>
        <input className={input} type="email" placeholder="Email" aria-label="Email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className={input} type="password" placeholder="Password" aria-label="Password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p role="alert" className="text-red-400 text-sm">{error}</p>}
        <button disabled={busy} className="w-full bg-gradient-to-r from-accent to-accent2 rounded-lg py-2 font-medium disabled:opacity-50">
          {busy ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}

function Dashboard({ onSignOut }: { onSignOut: () => void }) {
  const [schema, setSchema] = useState<Schema | null>(null);
  const [error, setError] = useState('');
  const [view, setView] = useState('updates');

  useEffect(() => {
    api.get('/schema').then((r) => setSchema(r.data), (err) => setError(errorText(err)));
  }, []);

  if (!schema) {
    return <div className="min-h-screen bg-slate-950 text-white p-8">{error || 'Loading...'}</div>;
  }

  const menu = [
    ...Object.entries(schema.collections).map(([key, c]) => ({ key, label: c.label })),
    { key: 'settings', label: 'Site settings' },
    { key: 'messages', label: 'Messages' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white md:flex">
      <aside className="md:w-60 md:min-h-screen border-b md:border-b-0 md:border-r border-white/10 p-4">
        <p className="font-bold text-lg mb-4">Portfolio admin</p>
        <nav className="flex md:flex-col flex-wrap gap-1">
          {menu.map((m) => (
            <button key={m.key} onClick={() => setView(m.key)} className={`text-left rounded-lg px-3 py-2 text-sm ${view === m.key ? 'bg-accent/25' : 'hover:bg-white/10'}`}>
              {m.label}
            </button>
          ))}
          <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/10">
            <ExternalLink className="w-4 h-4" /> View site
          </a>
          <button onClick={onSignOut} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/10">
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </nav>
      </aside>
      <main className="flex-1 p-4 md:p-8 max-w-3xl">
        <h1 className="text-2xl font-bold mb-6">{menu.find((m) => m.key === view)?.label}</h1>
        {view === 'settings' ? <SettingsView groups={schema.settings} />
          : view === 'messages' ? <MessagesView />
          : <ItemsView key={view} type={view} collection={schema.collections[view]} />}
      </main>
    </div>
  );
}

export default function AdminApp() {
  const [signedIn, setSignedIn] = useState(() => Boolean(getToken()));

  useEffect(() => {
    document.title = 'Portfolio admin';
    return onSignedOut(() => setSignedIn(false));
  }, []);

  if (!signedIn) return <Login onSignedIn={() => setSignedIn(true)} />;
  return <Dashboard onSignOut={() => { setToken(null); setSignedIn(false); }} />;
}
