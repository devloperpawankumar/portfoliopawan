import { useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { Bold, Code, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Quote, Redo2, Undo2 } from 'lucide-react';
import { API_URL } from '../config';
import MediaLibrary from './MediaLibrary';
import { Modal } from './ui';

const RichText = ({ value, onChange }: { value: string; onChange: (html: string) => void }) => {
  const [picking, setPicking] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const editor = useEditor({
    extensions: [StarterKit.configure({ link: { openOnClick: false } }), Image],
    content: value,
    shouldRerenderOnTransaction: true,
    editorProps: { attributes: { class: 'prose-body min-h-[16rem] px-4 py-3 focus:outline-none', 'aria-label': 'Article text' } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? '' : editor.getHTML()),
  });
  if (!editor) return null;

  const chain = () => editor.chain().focus();
  const tools = [
    { label: 'Heading', Icon: Heading2, active: editor.isActive('heading', { level: 2 }), run: () => chain().toggleHeading({ level: 2 }).run() },
    { label: 'Subheading', Icon: Heading3, active: editor.isActive('heading', { level: 3 }), run: () => chain().toggleHeading({ level: 3 }).run() },
    { label: 'Bold', Icon: Bold, active: editor.isActive('bold'), run: () => chain().toggleBold().run() },
    { label: 'Italic', Icon: Italic, active: editor.isActive('italic'), run: () => chain().toggleItalic().run() },
    { label: 'Bulleted list', Icon: List, active: editor.isActive('bulletList'), run: () => chain().toggleBulletList().run() },
    { label: 'Numbered list', Icon: ListOrdered, active: editor.isActive('orderedList'), run: () => chain().toggleOrderedList().run() },
    { label: 'Quote', Icon: Quote, active: editor.isActive('blockquote'), run: () => chain().toggleBlockquote().run() },
    { label: 'Code block', Icon: Code, active: editor.isActive('codeBlock'), run: () => chain().toggleCodeBlock().run() },
    { label: 'Link', Icon: Link2, active: editor.isActive('link'), run: () => setLink(editor.getAttributes('link').href ?? '') },
    { label: 'Image', Icon: ImagePlus, active: false, run: () => setPicking(true) },
    { label: 'Undo', Icon: Undo2, active: false, run: () => chain().undo().run() },
    { label: 'Redo', Icon: Redo2, active: false, run: () => chain().redo().run() },
  ];

  const applyLink = () => {
    const href = link!.trim();
    if (!href) chain().extendMarkRange('link').unsetLink().run();
    else chain().extendMarkRange('link').setLink({ href: /^(https?:|mailto:)/.test(href) ? href : `https://${href}` }).run();
    setLink(null);
  };

  return (
    <div className="rounded-lg border border-line bg-bg focus-within:border-accent">
      <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-1 border-b border-line p-1.5">
        {tools.map(({ label, Icon, active, run }) => (
          <button key={label} type="button" title={label} aria-label={label} aria-pressed={active} onClick={run}
            className={`rounded p-2 ${active ? 'bg-accent/15 text-accent' : 'text-muted hover:bg-line/50 hover:text-fg'}`}>
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>
      {link !== null && (
        <div className="flex gap-2 border-b border-line p-2">
          <input autoFocus className="field" placeholder="https://... (empty removes the link)" aria-label="Link address" value={link}
            onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyLink(); } }} />
          <button type="button" className="btn-primary" onClick={applyLink}>Apply</button>
        </div>
      )}
      <EditorContent editor={editor} />
      {picking && (
        <Modal title="Insert an image" wide onClose={() => setPicking(false)}>
          <MediaLibrary accept="image" onPick={(file) => {
            const src = file.url.startsWith('/api/') ? `${API_URL}${file.url}` : file.url;
            chain().setImage({ src: src.replace(API_URL, '') || src, alt: file.alt }).run();
            setPicking(false);
          }} />
        </Modal>
      )}
    </div>
  );
};

export default RichText;
