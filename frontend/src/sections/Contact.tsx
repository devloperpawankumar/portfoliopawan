import { useState } from 'react';
import axios from 'axios';
import { CheckCircle, Mail, MapPin, Phone, Send } from 'lucide-react';
import SocialLinks from '../components/layout/SocialLinks';
import Section from '../components/ui/Section';
import { API_URL } from '../config';
import { useContent } from '../content/useContent';
import type { Section as SectionData } from '../content/types';

const EMPTY = { name: '', email: '', subject: '', message: '', website: '' };
const FIELDS = [
  { name: 'name', label: 'Name', type: 'text', max: 100, complete: 'name' },
  { name: 'email', label: 'Email', type: 'email', max: 200, complete: 'email' },
  { name: 'subject', label: 'Subject', type: 'text', max: 200, complete: 'off' },
] as const;

const Contact = ({ section }: { section: SectionData }) => {
  const { settings: s } = useContent();
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');

  const change = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    setError('');
    try {
      await axios.post(`${API_URL}/send-email`, form, { timeout: 30000 });
      setForm(EMPTY);
      setState('sent');
    } catch (err) {
      setError((axios.isAxiosError(err) && err.response?.data?.message) || 'Your message could not be sent. Please try again.');
      setState('idle');
    }
  };

  const details = [
    { label: 'Email', value: s.email, Icon: Mail, href: `mailto:${s.email}` },
    { label: 'Phone', value: s.phone, Icon: Phone, href: `tel:${s.phone.replace(/\s/g, '')}` },
    { label: 'Location', value: s.location, Icon: MapPin, href: '' },
  ].filter((d) => d.value);

  return (
    <Section section={section}>
      <h3 className="text-xl font-semibold">{s.contactHeading}</h3>
      <p className="mt-3 max-w-2xl text-muted">{s.contactText}</p>

      <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm">
        {details.map(({ label, value, Icon, href }) => (
          <li key={label} className="flex items-center gap-2">
            <Icon className="h-4 w-4 text-accent" aria-label={label} />
            {href ? <a href={href} className="hover:text-accent">{value}</a> : value}
          </li>
        ))}
      </ul>
      <div className="mt-5"><SocialLinks /></div>

      <div className="card mt-8 p-6">
        {state === 'sent' ? (
          <div role="status" className="py-6 text-center">
            <CheckCircle className="mx-auto h-10 w-10 text-green-600" />
            <p className="mt-3 font-semibold">Message sent</p>
            <p className="text-sm text-muted">Thank you. I will reply soon.</p>
            <button onClick={() => setState('idle')} className="btn-secondary mt-5">Send another</button>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map((field) => (
              <label key={field.name} className={`text-sm font-medium ${field.name === 'subject' ? 'sm:col-span-2' : ''}`}>
                {field.label}
                <input className="field mt-1.5 font-normal" name={field.name} type={field.type} maxLength={field.max} autoComplete={field.complete} required value={form[field.name]} onChange={change} />
              </label>
            ))}
            <label className="text-sm font-medium sm:col-span-2">
              Message
              <textarea className="field mt-1.5 font-normal" name="message" rows={5} maxLength={5000} required value={form.message} onChange={change} />
            </label>
            {/* Trap for bots: hidden from people and screen readers. */}
            <input type="text" name="website" value={form.website} onChange={change} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
            {error && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{error}</p>}
            <div className="sm:col-span-2">
              <button disabled={state === 'sending'} className="btn-primary">
                {state === 'sending' ? 'Sending...' : 'Send message'} <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </Section>
  );
};

export default Contact;
