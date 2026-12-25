import { lazy, Suspense, useState } from 'react';
import { ArrowDown, ArrowUp, ImageIcon, Plus, Trash2, X } from 'lucide-react';
import { asset } from '../config';
import { percentage } from '../lib/format';
import MediaLibrary from './MediaLibrary';
import { Modal, Skeleton } from './ui';
import type { Field, Item, Values } from './api';

const RichText = lazy(() => import('./RichText'));

export type Refs = Record<string, Item[]>;
interface Props { field: Field; value: unknown; onChange: (value: unknown) => void; refs: Refs }

const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

function FileField({ field, value, onChange }: Props) {
  const [picking, setPicking] = useState(false);
  const url = String(value ?? '');
  const isImage = field.type === 'image';

  return (
    <div className="flex flex-wrap items-center gap-2">
      {isImage && url && <img src={asset(url)} alt="" className="h-11 w-11 rounded-lg border border-line object-cover" />}
      <input className="field min-w-0 flex-1" value={url} aria-label={field.label} placeholder="Choose a file or paste a link" onChange={(e) => onChange(e.target.value)} />
      <button type="button" className="btn-secondary" onClick={() => setPicking(true)}><ImageIcon className="h-4 w-4" /> Choose</button>
      {url && !isImage && <a href={asset(url)} target="_blank" rel="noopener noreferrer" className="text-link text-sm">Preview</a>}
      {url && <button type="button" aria-label="Remove file" className="p-2 text-muted hover:text-red-600" onClick={() => onChange('')}><X className="h-4 w-4" /></button>}
      {picking && (
        <Modal title={field.label} wide onClose={() => setPicking(false)}>
          <MediaLibrary accept={isImage ? 'image' : 'pdf'} onPick={(file) => { onChange(file.url); setPicking(false); }} />
        </Modal>
      )}
    </div>
  );
}

// Add one at a time; arrows change the order.
function TagList({ field, value, onChange }: Props) {
  const [text, setText] = useState('');
  const items = (value as string[] | undefined) ?? [];
  const add = () => {
    const added = text.split(',').map((t) => t.trim()).filter((t) => t && !items.includes(t));
    if (added.length) onChange([...items, ...added]);
    setText('');
  };

  return (
    <div>
      <ul className="mb-2 flex flex-wrap gap-2">
        {items.map((item, i) => (
          <li key={item} className="flex items-center gap-1 rounded-lg border border-line bg-bg py-1 pl-3 pr-1 text-sm">
            {item}
            <button type="button" aria-label={`Move ${item} earlier`} disabled={i === 0} className="p-1 text-muted disabled:opacity-30" onClick={() => onChange(move(items, i, i - 1))}><ArrowUp className="h-3 w-3 -rotate-90" /></button>
            <button type="button" aria-label={`Move ${item} later`} disabled={i === items.length - 1} className="p-1 text-muted disabled:opacity-30" onClick={() => onChange(move(items, i, i + 1))}><ArrowDown className="h-3 w-3 -rotate-90" /></button>
            <button type="button" aria-label={`Remove ${item}`} className="p-1 text-muted hover:text-red-600" onClick={() => onChange(items.filter((t) => t !== item))}><X className="h-3 w-3" /></button>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <input className="field" value={text} aria-label={`Add to ${field.label}`} placeholder="Type and press Enter" onChange={(e) => setText(e.target.value)} onBlur={add}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
        <button type="button" className="btn-secondary" onClick={add}>Add</button>
      </div>
    </div>
  );
}

function Repeater({ field, value, onChange, refs }: Props) {
  const rows = (value as Values[] | undefined) ?? [];
  return (
    <div className="space-y-2">
      {rows.map((row, i) => (
        <div key={i} className="flex items-start gap-2 rounded-lg border border-line p-3">
          <div className="min-w-0 flex-1">
            <Form fields={field.fields!} values={row} refs={refs} onChange={(next) => onChange(rows.map((r, j) => (j === i ? next : r)))} />
          </div>
          <div className="flex flex-col">
            <button type="button" aria-label="Move up" disabled={i === 0} className="p-1.5 text-muted disabled:opacity-30" onClick={() => onChange(move(rows, i, i - 1))}><ArrowUp className="h-4 w-4" /></button>
            <button type="button" aria-label="Move down" disabled={i === rows.length - 1} className="p-1.5 text-muted disabled:opacity-30" onClick={() => onChange(move(rows, i, i + 1))}><ArrowDown className="h-4 w-4" /></button>
            <button type="button" aria-label="Remove" className="p-1.5 text-red-600" onClick={() => onChange(rows.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></button>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...rows, {}])} className="text-link inline-flex items-center gap-1 text-sm"><Plus className="h-4 w-4" /> Add</button>
    </div>
  );
}

function Control(props: Props) {
  const { field, value, onChange, refs } = props;
  const text = Array.isArray(value) ? value.join('\n') : String(value ?? '');
  const common = { className: 'field', required: field.required };
  const nameOf = (item: Item) => String(item.data.title ?? item.id);

  switch (field.type) {
    case 'textarea':
    case 'lines':
      return <textarea {...common} rows={field.type === 'lines' ? 5 : 4} value={text} onChange={(e) => onChange(field.type === 'lines' ? e.target.value.split('\n') : e.target.value)} />;
    case 'boolean':
      return <input type="checkbox" className="h-5 w-5 accent-[rgb(var(--accent))]" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />;
    case 'select':
      return (
        <select {...common} value={text} onChange={(e) => onChange(e.target.value)}>
          <option value="">Choose...</option>
          {field.options!.map((option) => <option key={option}>{option}</option>)}
        </select>
      );
    case 'ref':
      return (
        <select {...common} value={text} onChange={(e) => onChange(e.target.value)}>
          <option value="">None</option>
          {(refs[field.ref!] ?? []).map((item) => <option key={item.id} value={item.id}>{nameOf(item)}</option>)}
        </select>
      );
    case 'refs': {
      const chosen = (value as string[] | undefined) ?? [];
      const all = refs[field.ref!] ?? [];
      if (!all.length) return <p className="text-sm text-muted">Nothing to choose yet. Create entries under "Blog tags" first.</p>;
      return (
        <div className="flex flex-wrap gap-2">
          {all.map((item) => (
            <label key={item.id} className={`cursor-pointer rounded-lg border px-3 py-1.5 text-sm ${chosen.includes(item.id) ? 'border-accent bg-accent/10' : 'border-line'}`}>
              <input type="checkbox" className="sr-only" checked={chosen.includes(item.id)}
                onChange={(e) => onChange(e.target.checked ? [...chosen, item.id] : chosen.filter((id) => id !== item.id))} />
              {nameOf(item)}
            </label>
          ))}
        </div>
      );
    }
    case 'color':
      return <input type="color" className="h-10 w-20 rounded border border-line bg-bg" value={text || '#1d4ed8'} onChange={(e) => onChange(e.target.value)} />;
    case 'list':
      return <TagList {...props} />;
    case 'image':
    case 'file':
      return <FileField {...props} />;
    case 'repeater':
      return <Repeater {...props} />;
    case 'richtext':
      return <Suspense fallback={<Skeleton rows={3} />}><RichText value={text} onChange={onChange} /></Suspense>;
    default:
      return (
        <input {...common} type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
          step={field.type === 'number' ? 'any' : undefined}
          value={text} onChange={(e) => onChange(e.target.value)} />
      );
  }
}

// Controls made of several buttons must not sit inside a <label>.
const COMPOUND = ['repeater', 'image', 'file', 'list', 'refs', 'richtext'];

export function Form({ fields, values, onChange, refs, errorField }: {
  fields: Field[]; values: Values; onChange: (values: Values) => void; refs: Refs; errorField?: string;
}) {
  return (
    <div className="space-y-5">
      {fields.map((field) => {
        const Wrapper = COMPOUND.includes(field.type) ? 'div' : 'label';
        const invalid = errorField === field.name;
        return (
          <Wrapper key={field.name} className={`block ${invalid ? 'rounded-lg outline outline-2 outline-offset-4 outline-red-600' : ''}`} data-field={field.name}>
            <span className="mb-1.5 block text-sm font-medium">{field.label}{field.required && <span className="text-red-600"> *</span>}</span>
            <Control field={field} value={values[field.name]} refs={refs} onChange={(v) => onChange({ ...values, [field.name]: v })} />
            {field.percentOf && percentage(values[field.percentOf], values[field.name]) && (
              <output className="mt-1.5 block text-sm text-muted">Percentage: <strong className="text-fg">{percentage(values[field.percentOf], values[field.name])}</strong></output>
            )}
          </Wrapper>
        );
      })}
    </div>
  );
}
