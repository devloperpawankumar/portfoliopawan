/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface Toast { id: number; text: string; error: boolean }
interface Question { text: string; detail?: string; action: string; resolve: (yes: boolean) => void }

interface Ui {
  toast: (text: string, error?: boolean) => void;
  confirm: (text: string, detail?: string, action?: string) => Promise<boolean>;
  // Set while a form has unsaved changes, so leaving asks first.
  dirty: React.MutableRefObject<boolean>;
}

const UiContext = createContext<Ui>(null!);
export const useUi = () => useContext(UiContext);

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); onClose(); }} aria-label={title}
      className={`w-[calc(100%-2rem)] rounded-xl border border-line bg-surface p-0 text-fg shadow-lift backdrop:bg-black/50 ${wide ? 'max-w-4xl' : 'max-w-md'}`}>
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <h2 className="font-semibold">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="rounded p-1 text-muted hover:text-fg"><X className="h-5 w-5" /></button>
      </div>
      <div className="max-h-[75vh] overflow-y-auto p-5">{children}</div>
    </dialog>
  );
}

export function UiProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [question, setQuestion] = useState<Question | null>(null);
  const dirty = useRef(false);

  const toast = useCallback((text: string, error = false) => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list, { id, text, error }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), error ? 7000 : 3500);
  }, []);

  const confirm = useCallback((text: string, detail?: string, action = 'Delete') =>
    new Promise<boolean>((resolve) => setQuestion({ text, detail, action, resolve })), []);

  const answer = (yes: boolean) => {
    question!.resolve(yes);
    setQuestion(null);
  };

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty.current) e.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);

  return (
    <UiContext.Provider value={{ toast, confirm, dirty }}>
      {children}
      {question && (
        <Modal title={question.text} onClose={() => answer(false)}>
          {question.detail && <p className="mb-5 whitespace-pre-line text-sm text-muted">{question.detail}</p>}
          <div className="flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={() => answer(false)}>Cancel</button>
            <button type="button" className="btn bg-red-600 text-white hover:bg-red-700" onClick={() => answer(true)}>{question.action}</button>
          </div>
        </Modal>
      )}
      <div aria-live="polite" className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <p key={t.id} className={`max-w-sm rounded-lg px-4 py-3 text-sm text-white shadow-lift ${t.error ? 'bg-red-700' : 'bg-zinc-800'}`}>{t.text}</p>
        ))}
      </div>
    </UiContext.Provider>
  );
}

export const Skeleton = ({ rows = 4 }: { rows?: number }) => (
  <div role="status" aria-label="Loading" className="animate-pulse space-y-3">
    {Array.from({ length: rows }, (_, i) => <div key={i} className="h-12 rounded-lg bg-line/60" />)}
  </div>
);

export const Empty = ({ children }: { children: ReactNode }) => (
  <div className="rounded-xl border border-dashed border-line px-6 py-12 text-center text-sm text-muted">{children}</div>
);

export const Pager = ({ page, total, size, onChange }: { page: number; total: number; size: number; onChange: (page: number) => void }) => {
  const pages = Math.ceil(total / size);
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-5 flex items-center justify-between text-sm">
      <button className="btn-secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
      <span className="text-muted">Page {page} of {pages}</span>
      <button className="btn-secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
    </nav>
  );
};
