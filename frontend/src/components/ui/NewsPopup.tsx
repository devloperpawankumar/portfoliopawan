import { useEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import Img from './Img';
import SmartLink from './SmartLink';
import { useContent } from '../../content/useContent';
import { formatDate } from '../../lib/format';
import type { Content } from '../../content/types';

const SEEN = 'portfolio-news-seen';
const seen = () => {
  try { return localStorage.getItem(SEEN); } catch { return null; }
};

interface Popup {
  key: string; at: string; tag: string; title: string; body: string; date?: string;
  image: string; contain?: boolean; link: string;
}

// The most recently saved item that has the popup option ticked, from any part of the site.
function latest({ collections: c }: Content): Popup | undefined {
  const section = (type: string) => {
    const found = c.sections.find((s) => s.type === type);
    return found ? `/#${found.slug}` : '';
  };
  const of = <T extends { id: string; popup?: boolean; popupAt?: string }>(
    list: T[], show: (item: T) => Omit<Popup, 'key' | 'at'>,
  ) => list.filter((i) => i.popup).map((i) => ({ ...show(i), key: `${i.id}:${i.popupAt ?? ''}`, at: i.popupAt ?? '' }));

  return [
    ...of(c.updates, (i) => ({ tag: i.tag || 'Latest news', title: i.title, body: i.body, date: i.date, image: i.image, link: i.link })),
    ...of(c.current, (i) => ({ tag: i.status || 'Currently working on', title: i.title, body: i.description, image: i.image, link: i.link || section('now') })),
    ...of(c.projects, (i) => ({ tag: 'Project', title: i.title, body: i.description, image: i.image, link: `/projects/${i.slug}` })),
    ...of(c.posts, (i) => ({ tag: 'Article', title: i.title, body: i.excerpt, date: i.publishedAt, image: i.cover, link: `/blog/${i.slug}` })),
    ...of(c.experience, (i) => ({ tag: 'Experience', title: `${i.role} at ${i.company}`, body: i.description, image: i.logo, contain: true, link: section('experience') })),
    ...of(c.education, (i) => ({ tag: 'Education', title: i.degree, body: i.institution, image: i.logo, contain: true, link: section('education') })),
    ...of(c.achievements, (i) => ({ tag: 'Achievement', title: i.title, body: i.description || i.issuer, image: i.image, link: i.link || section('achievements') })),
    ...of(c.certifications, (i) => ({ tag: 'Certification', title: i.title, body: i.description || i.issuer, image: i.image, link: i.link || section('certifications') })),
    ...of(c.testimonials, (i) => ({ tag: 'Testimonial', title: i.name, body: i.quote, image: i.image, contain: true, link: section('testimonials') })),
    ...of(c.blocks, (i) => ({ tag: 'New', title: i.title, body: i.body, image: i.image, link: i.linkUrl })),
  ].sort((a, b) => b.at.localeCompare(a.at))[0];
}

// Greets each visitor once; it returns only after the item is changed or another is ticked.
const NewsPopup = () => {
  const item = latest(useContent());
  const [shown, setShown] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const key = item?.key;

  useEffect(() => {
    if (!key || seen() === key) return;
    // Let the page appear first.
    const timer = setTimeout(() => setShown(true), 1200);
    return () => clearTimeout(timer);
  }, [key]);

  useEffect(() => {
    if (shown && !ref.current?.open) ref.current?.showModal();
  }, [shown]);

  if (!shown || !item) return null;

  const close = () => {
    try { localStorage.setItem(SEEN, item.key); } catch { /* shown again next visit */ }
    setShown(false);
  };

  return (
    <dialog ref={ref} onClose={close} aria-labelledby="news-title"
      // Only the dimmed area outside belongs to the dialog element itself.
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      className="w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-2xl border border-line bg-surface p-0 text-fg shadow-lift backdrop:bg-black/60">
      <div className="relative">
        <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-3 z-10 rounded-full border border-line bg-surface p-1.5 text-muted hover:text-fg">
          <X className="h-4 w-4" />
        </button>
        {item.image && <Img src={item.image} alt="" eager width={900} className={item.contain ? 'mx-auto mt-6 h-28 w-28 object-contain' : 'max-h-56 w-full object-cover'} />}
        <div className="p-6">
          <p className="flex flex-wrap items-center gap-3 pr-10 font-mono text-xs text-muted">
            <span className="chip">{item.tag}</span>
            {item.date && <time dateTime={item.date}>{formatDate(item.date)}</time>}
          </p>
          <h2 id="news-title" className="mt-3 text-xl font-semibold">{item.title}</h2>
          {item.body && <p className="mt-2 max-h-40 overflow-y-auto whitespace-pre-line text-muted">{item.body}</p>}
          <div className="mt-5 flex flex-wrap gap-3" onClick={(e) => { if ((e.target as Element).closest('a')) close(); }}>
            {item.link && <SmartLink url={item.link} className="btn-primary">Read more <ArrowRight className="h-4 w-4" /></SmartLink>}
            <button type="button" onClick={close} className="btn-secondary">Close</button>
          </div>
        </div>
      </div>
    </dialog>
  );
};

export default NewsPopup;
