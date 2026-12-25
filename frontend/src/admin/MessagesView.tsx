import { useCallback, useEffect, useState } from 'react';
import { Mail, MailOpen, Reply, Trash2 } from 'lucide-react';
import { api, errorText, type Message, type Page } from './api';
import { Empty, Modal, Pager, Skeleton, useUi } from './ui';

const MessagesView = () => {
  const { toast, confirm } = useUi();
  const [data, setData] = useState<(Page<Message> & { unread: number }) | null>(null);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [open, setOpen] = useState<Message | null>(null);

  const load = useCallback(() =>
    api.get('/messages', { params: { q: query, page, unread: unreadOnly } }).then((r) => setData(r.data), (err) => toast(errorText(err), true)),
  [query, page, unreadOnly, toast]);

  useEffect(() => {
    const timer = setTimeout(load, 200);
    return () => clearTimeout(timer);
  }, [load]);

  const act = (request: Promise<unknown>) => request.then(load, (err) => toast(errorText(err), true));
  const mark = (m: Message, read: boolean) => act(api.patch(`/messages/${m.id}`, { read }));

  const show = (m: Message) => {
    setOpen(m);
    if (!m.read) mark(m, true);
  };
  const remove = async (m: Message) => {
    if (!(await confirm('Delete this message?', `From ${m.name}: ${m.subject}`))) return;
    setOpen(null);
    act(api.delete(`/messages/${m.id}`));
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <input type="search" className="field max-w-xs" placeholder="Search messages" aria-label="Search messages" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={unreadOnly} onChange={(e) => { setUnreadOnly(e.target.checked); setPage(1); }} /> Unread only</label>
        {data && <span className="ml-auto text-sm text-muted">{data.unread} unread</span>}
      </div>

      {!data ? <Skeleton /> : data.items.length === 0 ? <Empty>No messages{query || unreadOnly ? ' match' : ' yet'}.</Empty> : (
        <ul className="card divide-y divide-line">
          {data.items.map((m) => (
            <li key={m.id} className="flex items-center gap-2 px-3 py-2.5">
              <button onClick={() => show(m)} className="min-w-0 flex-1 text-left">
                <span className={`block truncate text-sm ${m.read ? '' : 'font-semibold'}`}>{!m.read && <span aria-label="Unread" className="mr-2 inline-block h-2 w-2 rounded-full bg-accent" />}{m.subject}</span>
                <span className="block truncate text-xs text-muted">{m.name} · {new Date(m.createdAt).toLocaleString()}</span>
              </button>
              <button aria-label={m.read ? 'Mark unread' : 'Mark read'} onClick={() => mark(m, !m.read)} className="rounded-lg p-2 text-muted hover:bg-line/50">{m.read ? <MailOpen className="h-4 w-4" /> : <Mail className="h-4 w-4" />}</button>
              <button aria-label="Delete message" onClick={() => remove(m)} className="rounded-lg p-2 text-muted hover:bg-line/50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
      {data && <Pager page={page} total={data.total} size={20} onChange={setPage} />}

      {open && (
        <Modal title={open.subject} onClose={() => setOpen(null)}>
          <p className="text-sm text-muted">{open.name} · <span className="break-all">{open.email}</span></p>
          <p className="text-xs text-muted">{new Date(open.createdAt).toLocaleString()}</p>
          <p className="my-5 whitespace-pre-wrap break-words">{open.message}</p>
          <div className="flex justify-end gap-3">
            <button className="btn-secondary text-red-600" onClick={() => remove(open)}>Delete</button>
            <a className="btn-primary" href={`mailto:${open.email}?subject=${encodeURIComponent(`Re: ${open.subject}`)}`}><Reply className="h-4 w-4" /> Reply</a>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default MessagesView;
