import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { asset } from '../config';
import { api, errorField, errorText, type Collection, type Item, type Values } from './api';
import { Form, type Refs } from './Fields';
import { Empty, Pager, Skeleton, useUi } from './ui';

const SIZE = 15;
interface Draft { id?: string; data: Values; published: boolean }

const ItemsView = ({ type, collection }: { type: string; collection: Collection }) => {
  const { toast, confirm, dirty } = useUi();
  const [items, setItems] = useState<Item[] | null>(null);
  const [refs, setRefs] = useState<Refs>({});
  const [draft, setDraft] = useState<Draft | null>(null);
  const [invalid, setInvalid] = useState('');
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    const needed = [...new Set(collection.fields.flatMap((f) => (f.ref ? [f.ref] : [])))];
    const [list, ...lists] = await Promise.all([type, ...needed].map((t) => api.get(`/items/${t}`).then((r) => r.data)));
    setItems(list);
    setRefs(Object.fromEntries(needed.map((t, i) => [t, lists[i]])));
  }, [type, collection]);

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setInvalid(errorField(err));
      toast(errorText(err), true);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { load().catch((err) => toast(errorText(err), true)); }, [load, toast]);
  useEffect(() => () => { dirty.current = false; }, [dirty]);

  const title = (item: Item) => String(item.data[collection.titleField] || item.data.type || 'Untitled');

  const edit = (next: Draft | null) => {
    setDraft(next);
    setInvalid('');
    window.scrollTo(0, 0);
  };
  const close = async () => {
    if (dirty.current && !(await confirm('Discard your changes?', undefined, 'Discard'))) return;
    dirty.current = false;
    edit(null);
  };

  const save = (publish: boolean) => (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const { id, data } = draft!;
      const body = { data, published: publish };
      await (id ? api.put(`/items/${type}/${id}`, body) : api.post(`/items/${type}`, body));
      dirty.current = false;
      toast(publish ? 'Saved and visible on the portfolio' : 'Saved as hidden draft');
      edit(null);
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
    toast(item.published ? 'Hidden from the portfolio' : 'Now visible');
    await load();
  });

  const remove = async (item: Item) => {
    if (!(await confirm(`Delete "${title(item)}"?`, 'This cannot be undone. To keep it but take it off the site, hide it instead.'))) return;
    run(async () => {
      await api.delete(`/items/${type}/${item.id}`);
      toast('Deleted');
      await load();
    });
  };

  if (draft) {
    return (
      <form onSubmit={save(true)} className="card max-w-3xl p-5 sm:p-6">
        <Form fields={collection.fields} values={draft.data} refs={refs} errorField={invalid}
          onChange={(data) => { dirty.current = true; setDraft({ ...draft, data }); }} />
        <div className="sticky bottom-0 -mx-5 -mb-5 mt-6 flex flex-wrap gap-3 border-t border-line bg-surface px-5 py-4 sm:-mx-6 sm:-mb-6 sm:px-6">
          <button disabled={busy} className="btn-primary">{busy ? 'Saving...' : 'Publish'}</button>
          <button type="button" disabled={busy} className="btn-secondary" onClick={save(false)}>Save as draft</button>
          <button type="button" className="btn-secondary" onClick={close}>Cancel</button>
        </div>
      </form>
    );
  }

  const text = query.trim().toLowerCase();
  const filtered = (items ?? []).filter((i) =>
    (status === 'all' || i.published === (status === 'visible')) &&
    (!text || JSON.stringify(i.data).toLowerCase().includes(text)));
  const current = Math.min(page, Math.max(1, Math.ceil(filtered.length / SIZE)));
  const sortable = !text && status === 'all';
  const icon = 'rounded-lg p-2 text-muted hover:bg-line/50 hover:text-fg disabled:opacity-25';

  return (
    <div>
      {collection.help && <p className="mb-4 max-w-2xl text-sm text-muted">{collection.help}</p>}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input type="search" className="field max-w-xs" placeholder="Search" aria-label="Search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
        <select className="field w-auto" aria-label="Filter by visibility" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="all">All</option><option value="visible">Visible</option><option value="hidden">Hidden</option>
        </select>
        <button onClick={() => edit({ data: {}, published: true })} className="btn-primary ml-auto"><Plus className="h-4 w-4" /> Add new</button>
      </div>

      {!items ? <Skeleton /> : filtered.length === 0 ? (
        <Empty>{items.length ? 'Nothing matches your search.' : 'Nothing here yet. This stays hidden on your portfolio until you add something.'}</Empty>
      ) : (
        <ul className="card divide-y divide-line">
          {filtered.slice((current - 1) * SIZE, current * SIZE).map((item) => {
            const index = items.indexOf(item);
            const image = String(item.data.image || item.data.cover || item.data.logo || '');
            return (
              <li key={item.id} className="flex flex-wrap items-center gap-3 px-3 py-2.5">
                {image && <img src={asset(image)} alt="" className="h-10 w-10 rounded-md border border-line object-cover" />}
                <button type="button" onClick={() => edit({ id: item.id, data: item.data, published: item.published })} className="min-w-[8rem] flex-1 text-left">
                  <span className="block truncate text-sm font-medium">{title(item)}</span>
                  <span className="text-xs text-muted">{item.published ? 'Visible' : 'Hidden'}{item.updatedAt && ` · edited ${new Date(item.updatedAt).toLocaleDateString()}`}</span>
                </button>
                <div className="ml-auto flex">
                  <button className={icon} aria-label={`Move ${title(item)} up`} disabled={busy || !sortable || index === 0} onClick={() => move(index, -1)}><ArrowUp className="h-4 w-4" /></button>
                  <button className={icon} aria-label={`Move ${title(item)} down`} disabled={busy || !sortable || index === items.length - 1} onClick={() => move(index, 1)}><ArrowDown className="h-4 w-4" /></button>
                  <button className={icon} aria-label={`${item.published ? 'Hide' : 'Show'} ${title(item)}`} disabled={busy} onClick={() => toggle(item)}>{item.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}</button>
                  <button className={icon} aria-label={`Edit ${title(item)}`} onClick={() => edit({ id: item.id, data: item.data, published: item.published })}><Pencil className="h-4 w-4" /></button>
                  <button className={`${icon} hover:text-red-600`} aria-label={`Delete ${title(item)}`} disabled={busy} onClick={() => remove(item)}><Trash2 className="h-4 w-4" /></button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Pager page={current} total={filtered.length} size={SIZE} onChange={setPage} />
    </div>
  );
};

export default ItemsView;
