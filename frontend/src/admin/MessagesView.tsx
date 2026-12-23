import { useEffect, useState } from 'react';
import { Mail, MailOpen, Trash2 } from 'lucide-react';
import { api, errorText, type Message } from './api';

const MessagesView = () => {
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [error, setError] = useState('');

  const load = () => api.get('/messages').then((r) => setMessages(r.data), (err) => setError(errorText(err)));
  useEffect(() => { load(); }, []);

  const act = (request: Promise<unknown>) => request.then(load, (err) => setError(errorText(err)));

  if (!messages) return <p className="text-slate-400">{error || 'Loading...'}</p>;

  return (
    <div className="space-y-3">
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {messages.length === 0 && <p className="text-slate-400">No messages yet.</p>}
      {messages.map((m) => (
        <article key={m.id} className={`border rounded-lg p-4 ${m.read ? 'border-white/10 bg-white/5' : 'border-accent/50 bg-accent/10'}`}>
          <div className="flex items-start gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold">{m.subject}</h3>
              <p className="text-sm text-slate-400 break-all">
                {m.name} · <a className="underline" href={`mailto:${m.email}`}>{m.email}</a> · {new Date(m.createdAt).toLocaleString()}
              </p>
            </div>
            <button aria-label={m.read ? 'Mark unread' : 'Mark read'} onClick={() => act(api.patch(`/messages/${m.id}`, { read: !m.read }))} className="p-2 hover:bg-white/10 rounded">
              {m.read ? <MailOpen className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
            </button>
            <button aria-label="Delete message" onClick={() => window.confirm('Delete this message?') && act(api.delete(`/messages/${m.id}`))} className="p-2 hover:bg-white/10 rounded text-red-400">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <p className="mt-3 whitespace-pre-wrap break-words">{m.message}</p>
        </article>
      ))}
    </div>
  );
};

export default MessagesView;
