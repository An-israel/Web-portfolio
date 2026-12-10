'use client';

import { useRef } from 'react';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import ImageExt from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Simple rich-text editor for blog posts. `value` is the starting content
 * (mount it once the post has loaded, e.g. with key={post.id}). Produces clean HTML (headings,
 * bold/italic, lists, quotes, links, images, code). Pasting from Google Docs
 * or Word keeps the basic formatting.
 */
export function RichEditor({
  value,
  onChange,
  onUploadImage,
  uploading,
}: {
  value: string;
  onChange: (html: string) => void;
  onUploadImage: (file: File) => Promise<string | null>;
  uploading?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: null, target: null } }),
      ImageExt.configure({ HTMLAttributes: { loading: 'lazy' } }),
      Placeholder.configure({ placeholder: 'Start writing… (tip: use “Heading” for each section — it helps Google understand the article)' }),
    ],
    content: value,
    editorProps: { attributes: { class: 'post-body min-h-[420px] px-6 py-5 focus:outline-none' } },
    onUpdate: ({ editor: e }) => onChange(e.getHTML()),
  });

  async function pickImage(file: File) {
    const url = await onUploadImage(file);
    if (url && editor) editor.chain().focus().setImage({ src: url, alt: '' }).run();
  }

  return (
    <div className="rounded-md border border-[var(--steel)] bg-[var(--obsidian)]">
      {editor && <Toolbar editor={editor} onImage={() => fileRef.current?.click()} uploading={uploading} />}
      <EditorContent editor={editor} />
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) pickImage(f);
          e.target.value = '';
        }}
      />
    </div>
  );
}

function Toolbar({ editor, onImage, uploading }: { editor: Editor; onImage: () => void; uploading?: boolean }) {
  const btn = (active: boolean) =>
    cn(
      'grid h-9 w-9 place-items-center rounded-md transition-colors',
      active ? 'bg-white text-black' : 'text-[var(--mist)] hover:bg-white/10 hover:text-white'
    );

  function setLink() {
    const prev = editor.getAttributes('link').href as string | undefined;
    const url = window.prompt('Link address (https://…). Leave empty to remove the link.', prev ?? 'https://');
    if (url === null) return;
    if (url.trim() === '' || url === 'https://') return editor.chain().focus().unsetLink().run();
    editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run();
  }

  const items: [string, React.ReactNode, () => void, boolean][] = [
    ['Heading', <Heading2 key="h2" className="h-4 w-4" />, () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive('heading', { level: 2 })],
    ['Sub-heading', <Heading3 key="h3" className="h-4 w-4" />, () => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive('heading', { level: 3 })],
    ['Bold', <Bold key="b" className="h-4 w-4" />, () => editor.chain().focus().toggleBold().run(), editor.isActive('bold')],
    ['Italic', <Italic key="i" className="h-4 w-4" />, () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic')],
    ['Strike', <Strikethrough key="s" className="h-4 w-4" />, () => editor.chain().focus().toggleStrike().run(), editor.isActive('strike')],
    ['Bullet list', <List key="ul" className="h-4 w-4" />, () => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList')],
    ['Numbered list', <ListOrdered key="ol" className="h-4 w-4" />, () => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList')],
    ['Quote', <Quote key="q" className="h-4 w-4" />, () => editor.chain().focus().toggleBlockquote().run(), editor.isActive('blockquote')],
    ['Code', <Code key="c" className="h-4 w-4" />, () => editor.chain().focus().toggleCodeBlock().run(), editor.isActive('codeBlock')],
    ['Divider', <Minus key="hr" className="h-4 w-4" />, () => editor.chain().focus().setHorizontalRule().run(), false],
    ['Link', <Link2 key="a" className="h-4 w-4" />, setLink, editor.isActive('link')],
  ];

  return (
    <div className="sticky top-16 z-10 flex flex-wrap items-center gap-1 border-b border-[var(--steel)] bg-[var(--graphite)] p-2">
      {items.map(([label, icon, run, active]) => (
        <button key={label} type="button" title={label} aria-label={label} onClick={run} className={btn(active)}>
          {icon}
        </button>
      ))}
      <button type="button" title="Image" aria-label="Insert image" onClick={onImage} className={btn(false)} disabled={uploading}>
        {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
      </button>
      <span className="mx-1 h-6 w-px bg-[var(--steel)]" />
      <button type="button" title="Undo" aria-label="Undo" onClick={() => editor.chain().focus().undo().run()} className={btn(false)}>
        <Undo2 className="h-4 w-4" />
      </button>
      <button type="button" title="Redo" aria-label="Redo" onClick={() => editor.chain().focus().redo().run()} className={btn(false)}>
        <Redo2 className="h-4 w-4" />
      </button>
    </div>
  );
}
