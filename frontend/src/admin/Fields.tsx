import { useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import { asset } from '../config';
import { errorText, upload, type Field, type Values } from './api';

export const input = 'w-full bg-slate-900 border border-white/15 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:border-accent focus:outline-none';

interface Props { field: Field; value: unknown; onChange: (value: unknown) => void }

function FileField({ field, value, onChange }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const url = String(value ?? '');

  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      onChange(await upload(file));
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="flex gap-2 items-center">
        {field.type === 'image' && url && <img src={asset(url)} alt="" className="w-10 h-10 rounded object-cover shrink-0" />}
        <input className={input} value={url} placeholder="Upload a file or paste a link" onChange={(e) => onChange(e.target.value)} />
        <label className="shrink-0 cursor-pointer bg-white/10 hover:bg-white/20 rounded-lg px-3 py-2 flex items-center gap-2 text-sm">
          <Upload className="w-4 h-4" /> {busy ? 'Uploading...' : 'Upload'}
          <input
            type="file"
            className="sr-only"
            disabled={busy}
            accept={field.type === 'image' ? 'image/jpeg,image/png,image/webp,image/gif' : 'application/pdf'}
            onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }}
          />
        </label>
      </div>
      {error && <p className="text-red-400 text-sm mt-1">{error}</p>}
    </div>
  );
}

function Repeater({ field, value, onChange }: Props) {
  const rows = (value as Values[] | undefined) ?? [];
  return (
    <div className="space-y-2">
      {rows.map((row, i) => (
        <div key={i} className="flex gap-2 items-start border border-white/10 rounded-lg p-3">
          <div className="flex-1">
            <Form fields={field.fields!} values={row} onChange={(next) => onChange(rows.map((r, j) => (j === i ? next : r)))} />
          </div>
          <button type="button" aria-label="Remove" onClick={() => onChange(rows.filter((_, j) => j !== i))} className="p-2 text-red-400 hover:bg-white/10 rounded">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...rows, {}])} className="flex items-center gap-1 text-sm text-purple-300 hover:text-white">
        <Plus className="w-4 h-4" /> Add
      </button>
    </div>
  );
}

function Control(props: Props) {
  const { field, value, onChange } = props;
  const text = Array.isArray(value) ? value.join(', ') : String(value ?? '');
  const common = { className: input, required: field.required };

  switch (field.type) {
    case 'textarea':
      return <textarea {...common} rows={4} value={text} onChange={(e) => onChange(e.target.value)} />;
    case 'boolean':
      return <input type="checkbox" className="w-5 h-5 accent-purple-500" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />;
    case 'select':
      return (
        <select {...common} value={text} onChange={(e) => onChange(e.target.value)}>
          <option value="">Choose...</option>
          {field.options!.map((option) => <option key={option}>{option}</option>)}
        </select>
      );
    case 'color':
      return <input type="color" className="h-10 w-20 bg-transparent" value={text || '#000000'} onChange={(e) => onChange(e.target.value)} />;
    case 'image':
    case 'file':
      return <FileField {...props} />;
    case 'repeater':
      return <Repeater {...props} />;
    default:
      return (
        <input
          {...common}
          type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
          value={text}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
}

export function Form({ fields, values, onChange }: { fields: Field[]; values: Values; onChange: (values: Values) => void }) {
  return (
    <div className="space-y-4">
      {fields.map((field) => {
        // A repeater has its own buttons, so it must not sit inside a <label>.
        const Wrapper = ['repeater', 'image', 'file'].includes(field.type) ? 'div' : 'label';
        return (
          <Wrapper key={field.name} className="block">
            <span className="block text-sm text-slate-300 mb-1">{field.label}{field.required && ' *'}</span>
            <Control field={field} value={values[field.name]} onChange={(v) => onChange({ ...values, [field.name]: v })} />
          </Wrapper>
        );
      })}
    </div>
  );
}
