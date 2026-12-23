import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { api, errorText, type Collection, type Item, type Values } from './api';
import { Form } from './Fields';

interface Draft { id?: string; data: Values; published: boolean }

const ItemsView = ({ type, collection }: { type: string; collection: Collection }) => {
  const [items, setItems] = useState<Item[] | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => api.get(`/items/${type}`).then((r) => setItems(r.data));
  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { run(load); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const { id, ...body } = draft!;
      await (id ? api.put(`/items/${type}/${id}`, body) : api.post(`/items/${type}`, body));
      setDraft(null);
      await load();
    });
  };

  const move = (index: number, step: number) => run(async () => {
    const ids = items!.map((i) => i.id);
    [ids[index], ids[index + step]] = [ids[index + step], ids[index]];
    await api.put(`/items/${type}/order`, { ids });
    await load();
  });

  const toggle = (item: Item) => run(async () => {
    await api.put(`/items/${type}/${item.id}`, { data: item.data, published: !item.published });
    await load();
  });

  const remove = (item: Item) => {
    if (!window.confirm(`Delete "${item.data[collection.titleField]}"? This cannot be undone.`)) return;
    run(async () => {
      await api.delete(`/items/${type}/${item.id}`);
      await load();
    });
  };

  if (draft) {
    return (
      <form onSubmit={save} className="space-y-4">
        <Form fields={collection.fields} values={draft.data} onChange={(data) => setDraft({ ...draft, data })} />
        <label className="flex items-center gap-2">
          <input type="checkbox" className="w-5 h-5 accent-purple-500" checked={draft.published} onChange={(e) => setDraft({ ...draft, published: e.target.checked })} />
          Visible on the portfolio
        </label>
        {error && <p role="alert" className="text-red-400">{error}</p>}
        <div className="flex gap-3">
          <button disabled={busy} className="bg-gradient-to-r from-accent to-accent2 rounded-lg px-6 py-2 font-medium disabled:opacity-50">
            {busy ? 'Saving...' : 'Save'}
          </button>
          <button type="button" onClick={() => { setDraft(null); setError(''); }} className="bg-white/10 rounded-lg px-6 py-2">Cancel</button>
        </div>
      </form>
    );
  }

  const iconButton = 'p-2 rounded hover:bg-white/10 disabled:opacity-25';

  return (
    <div>
      {collection.help && <p className="text-slate-400 text-sm mb-4">{collection.help}</p>}
      <button onClick={() => setDraft({ data: type === 'sections' ? { showInNav: true } : {}, published: true })} className="flex items-center gap-2 bg-gradient-to-r from-accent to-accent2 rounded-lg px-4 py-2 mb-4 font-medium">
        <Plus className="w-4 h-4" /> Add new
      </button>
      {error && <p role="alert" className="text-red-400 mb-3">{error}</p>}
      {items?.length === 0 && <p className="text-slate-400">Nothing here yet. This section stays hidden on your portfolio until you add something.</p>}
      <ul className="space-y-2">
        {items?.map((item, index) => {
          const title = String(item.data[collection.titleField] || item.data.navLabel || item.data.type || 'Untitled');
          return (
            <li key={item.id} className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-2">
              <span className={`flex-1 truncate ${item.published ? '' : 'text-slate-500 line-through'}`}>{title}</span>
              <button className={iconButton} aria-label={`Move ${title} up`} disabled={busy || index === 0} onClick={() => move(index, -1)}><ArrowUp className="w-4 h-4" /></button>
              <button className={iconButton} aria-label={`Move ${title} down`} disabled={busy || index === items.length - 1} onClick={() => move(index, 1)}><ArrowDown className="w-4 h-4" /></button>
              <button className={iconButton} aria-label={`${item.published ? 'Hide' : 'Show'} ${title}`} disabled={busy} onClick={() => toggle(item)}>
                {item.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button className={iconButton} aria-label={`Edit ${title}`} onClick={() => setDraft({ id: item.id, data: item.data, published: item.published })}><Pencil className="w-4 h-4" /></button>
              <button className={`${iconButton} text-red-400`} aria-label={`Delete ${title}`} disabled={busy} onClick={() => remove(item)}><Trash2 className="w-4 h-4" /></button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default ItemsView;
