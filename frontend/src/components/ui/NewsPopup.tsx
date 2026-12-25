import { useEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import Img from './Img';
import SmartLink from './SmartLink';
import { useContent } from '../../content/useContent';
import { formatDate } from '../../lib/format';

const SEEN = 'portfolio-news-seen';
const seen = () => {
  try { return localStorage.getItem(SEEN); } catch { return null; }
};

// The newest update marked for it greets each visitor once.
const NewsPopup = () => {
  const item = useContent().collections.updates.find((u) => u.popup);
  const [shown, setShown] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const id = item?.id;

  useEffect(() => {
    if (!id || seen() === id) return;
    // Let the page appear first.
    const timer = setTimeout(() => setShown(true), 1200);
    return () => clearTimeout(timer);
  }, [id]);

  useEffect(() => {
    if (shown && !ref.current?.open) ref.current?.showModal();
  }, [shown]);

  if (!shown || !item) return null;

  const close = () => {
    try { localStorage.setItem(SEEN, item.id); } catch { /* shown again next visit */ }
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
        {item.image && <Img src={item.image} alt="" eager width={900} className="max-h-56 w-full object-cover" />}
        <div className="p-6">
          <p className="flex flex-wrap items-center gap-3 pr-10 font-mono text-xs text-muted">
            <span className="chip">{item.tag || 'Latest news'}</span>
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
