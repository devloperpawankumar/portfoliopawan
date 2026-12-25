import { useState } from 'react';
import { api, errorText } from './api';
import { useUi } from './ui';

const Account = ({ email }: { email: string }) => {
  const { toast } = useUi();
  const [form, setForm] = useState({ current: '', next: '', again: '' });
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.next !== form.again) return toast('The new passwords do not match', true);
    setBusy(true);
    try {
      await api.post('/password', form);
      setForm({ current: '', next: '', again: '' });
      toast('Password changed. Other devices were signed out.');
    } catch (err) {
      toast(errorText(err), true);
    } finally {
      setBusy(false);
    }
  };

  const fields = [
    { name: 'current', label: 'Current password', complete: 'current-password' },
    { name: 'next', label: 'New password (12 characters or more)', complete: 'new-password' },
    { name: 'again', label: 'New password again', complete: 'new-password' },
  ] as const;

  return (
    <form onSubmit={save} className="card max-w-md space-y-4 p-6">
      <p className="text-sm text-muted">Signed in as {email}</p>
      {fields.map((f) => (
        <label key={f.name} className="block text-sm font-medium">{f.label}
          <input type="password" required minLength={f.name === 'current' ? undefined : 12} autoComplete={f.complete} className="field mt-1.5 font-normal"
            value={form[f.name]} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
        </label>
      ))}
      <button disabled={busy} className="btn-primary">{busy ? 'Saving...' : 'Change password'}</button>
    </form>
  );
};

export default Account;
