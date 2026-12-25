import { useCallback, useEffect, useState } from 'react';
import { Check, FileText, RefreshCw, Trash2, Upload } from 'lucide-react';
import { asset } from '../config';
import { api, errorText, IMAGE_TYPES, upload, type MediaFile, type Page } from './api';
import { Empty, Pager, Skeleton, useUi } from './ui';

const SIZE = 24;

interface Props {
  // When given, clicking a file chooses it instead of opening its details.
  onPick?: (file: MediaFile) => void;
  accept?: 'image' | 'pdf';
}

const UploadButton = ({ label, accept, busy, onFile, icon: Icon = Upload }: { label: string; accept: string; busy: boolean; onFile: (f: File) => void; icon?: typeof Upload }) => (
  <label className="btn-secondary cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-accent">
    <Icon className="h-4 w-4" /> {busy ? 'Uploading...' : label}
    <input type="file" className="sr-only" accept={accept} disabled={busy}
      onChange={(e) => { const file = e.target.files?.[0]; if (file) onFile(file); e.target.value = ''; }} />
  </label>
);

const MediaLibrary = ({ onPick, accept }: Props) => {
  const { toast, confirm } = useUi();
  const [data, setData] = useState<Page<MediaFile> | null>(null);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<MediaFile | null>(null);
  const [alt, setAlt] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() =>
    api.get('/media', { params: { q: query, page } }).then((r) => setData(r.data), (err) => toast(errorText(err), true)),
  [query, page, toast]);

  useEffect(() => {
    const timer = setTimeout(load, 200);
    return () => clearTimeout(timer);
  }, [load]);

  const open = (file: MediaFile) => {
    if (onPick) return onPick(file);
    setSelected(file);
    setAlt(file.alt);
  };

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    try {
      await action();
    } catch (err) {
      toast(errorText(err), true);
    } finally {
      setBusy(false);
    }
  };

  const add = (file: File) => run(async () => {
    const saved = await upload(file);
    toast('Uploaded');
    if (onPick) return onPick(saved);
    open(saved);
    await load();
  });

  const replace = (file: File) => run(async () => {
    setSelected(await upload(file, selected!.id));
    toast('File replaced everywhere it was used');
    await load();
  });

  const saveAlt = () => run(async () => {
    setSelected((await api.patch(`/media/${selected!.id}`, { alt })).data);
    toast('Description saved');
    await load();
  });

  const remove = () => run(async () => {
    const uses: string[] = (await api.get(`/media/${selected!.id}/usage`)).data;
    const detail = uses.length
      ? `It is used in:\n${uses.join('\n')}\n\nThose places will show a broken file.`
      : 'It is not used anywhere. This cannot be undone.';
    if (!(await confirm(`Delete ${selected!.filename}?`, detail))) return;
    await api.delete(`/media/${selected!.id}`, { params: { force: uses.length > 0 } });
    setSelected(null);
    toast('File deleted');
    await load();
  });

  const acceptTypes = accept === 'image' ? IMAGE_TYPES : accept === 'pdf' ? 'application/pdf' : `${IMAGE_TYPES},application/pdf`;
  const files = data?.items.filter((f) => !accept || (accept === 'pdf') === (f.contentType === 'application/pdf'));

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <input type="search" className="field max-w-xs" placeholder="Search files" aria-label="Search files" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
        <UploadButton label="Upload file" accept={acceptTypes} busy={busy} onFile={add} />
      </div>

      {selected && !onPick && (
        <div className="card mb-5 flex flex-col gap-4 p-4 sm:flex-row">
          {selected.contentType === 'application/pdf'
            ? <a href={asset(selected.url)} target="_blank" rel="noopener noreferrer" className="flex h-40 w-40 items-center justify-center rounded-lg border border-line text-muted"><FileText className="h-10 w-10" /></a>
            : <img src={asset(selected.url)} alt={selected.alt} className="h-40 w-40 rounded-lg border border-line object-contain" />}
          <div className="min-w-0 flex-1 space-y-3">
            <p className="truncate text-sm font-medium">{selected.filename} <span className="text-muted">· {Math.ceil(selected.size / 1024)} KB</span></p>
            <label className="block text-sm">Alt text (describes the image)
              <input className="field mt-1" value={alt} onChange={(e) => setAlt(e.target.value)} />
            </label>
            <div className="flex flex-wrap gap-2">
              <button className="btn-primary" disabled={busy || alt === selected.alt} onClick={saveAlt}>Save description</button>
              <UploadButton label="Replace file" icon={RefreshCw} accept={selected.contentType === 'application/pdf' ? 'application/pdf' : IMAGE_TYPES} busy={busy} onFile={replace} />
              <button className="btn-secondary text-red-600" disabled={busy} onClick={remove}><Trash2 className="h-4 w-4" /> Delete</button>
              <button className="btn-secondary" onClick={() => setSelected(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {!files ? <Skeleton /> : files.length === 0 ? <Empty>No files yet. Upload an image or a PDF.</Empty> : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {files.map((file) => (
            <li key={file.id}>
              <button type="button" onClick={() => open(file)} className={`card card-hover w-full overflow-hidden text-left ${selected?.id === file.id ? 'border-accent' : ''}`}>
                {file.contentType === 'application/pdf'
                  ? <span className="flex aspect-square items-center justify-center text-muted"><FileText className="h-8 w-8" /></span>
                  : <img src={asset(file.url)} alt={file.alt} loading="lazy" className="aspect-square w-full object-cover" />}
                <span className="flex items-center gap-1 border-t border-line px-2 py-1.5 text-xs">
                  {selected?.id === file.id && <Check className="h-3 w-3 text-accent" />}<span className="truncate">{file.filename}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {data && <Pager page={page} total={data.total} size={SIZE} onChange={setPage} />}
    </div>
  );
};

export default MediaLibrary;
