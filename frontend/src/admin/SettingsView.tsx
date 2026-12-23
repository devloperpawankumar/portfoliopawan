import { useEffect, useState } from 'react';
import { api, errorText, type Schema, type Values } from './api';
import { Form } from './Fields';

const SettingsView = ({ groups }: { groups: Schema['settings'] }) => {
  const [values, setValues] = useState<Values | null>(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/settings').then((r) => setValues(r.data), (err) => setStatus(errorText(err)));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatus('');
    try {
      setValues((await api.put('/settings', values)).data);
      setStatus('Saved. Your portfolio is updated.');
    } catch (err) {
      setStatus(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  if (!values) return <p className="text-slate-400">{status || 'Loading...'}</p>;

  return (
    <form onSubmit={save} className="space-y-8">
      {groups.map((group) => (
        <fieldset key={group.group} className="bg-white/5 border border-white/10 rounded-xl p-5">
          <legend className="px-2 font-semibold">{group.group}</legend>
          <Form fields={group.fields} values={values} onChange={(v) => { setValues(v); setStatus(''); }} />
        </fieldset>
      ))}
      <div className="sticky bottom-0 bg-slate-950/95 py-3 flex items-center gap-4">
        <button disabled={busy} className="bg-gradient-to-r from-accent to-accent2 rounded-lg px-6 py-2 font-medium disabled:opacity-50">
          {busy ? 'Saving...' : 'Save changes'}
        </button>
        <p role="status" className="text-sm text-slate-300">{status}</p>
      </div>
    </form>
  );
};

export default SettingsView;
