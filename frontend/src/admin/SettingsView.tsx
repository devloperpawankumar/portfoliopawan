import { useEffect, useState } from 'react';
import { api, errorField, errorText, type Schema, type Values } from './api';
import { Form } from './Fields';
import { Skeleton, useUi } from './ui';

const SettingsView = ({ groups }: { groups: Schema['settings'] }) => {
  const { toast, dirty } = useUi();
  const [values, setValues] = useState<Values | null>(null);
  const [tab, setTab] = useState(groups[0].group);
  const [busy, setBusy] = useState(false);
  const [invalid, setInvalid] = useState('');

  useEffect(() => {
    api.get('/settings').then((r) => setValues(r.data), (err) => toast(errorText(err), true));
    return () => { dirty.current = false; };
  }, [toast, dirty]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setInvalid('');
    try {
      setValues((await api.put('/settings', values)).data);
      dirty.current = false;
      toast('Saved. Your portfolio is updated.');
    } catch (err) {
      const field = errorField(err);
      setInvalid(field);
      const group = groups.find((g) => g.fields.some((f) => f.name === field));
      if (group) setTab(group.group);
      toast(errorText(err), true);
    } finally {
      setBusy(false);
    }
  };

  if (!values) return <Skeleton />;
  const group = groups.find((g) => g.group === tab)!;

  return (
    <form onSubmit={save} noValidate className="max-w-3xl">
      <div role="tablist" className="mb-4 flex flex-wrap gap-2">
        {groups.map((g) => (
          <button key={g.group} type="button" role="tab" aria-selected={tab === g.group} onClick={() => setTab(g.group)}
            className={`rounded-lg border px-3 py-1.5 text-sm ${tab === g.group ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted'}`}>
            {g.group}
          </button>
        ))}
      </div>
      <div className="card p-5 sm:p-6">
        <Form fields={group.fields} values={values} refs={{}} errorField={invalid} onChange={(v) => { dirty.current = true; setValues(v); }} />
        <button disabled={busy} className="btn-primary mt-6">{busy ? 'Saving...' : 'Save changes'}</button>
      </div>
    </form>
  );
};

export default SettingsView;
