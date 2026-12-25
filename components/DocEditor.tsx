"use client";

import { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Lock,
} from "lucide-react";

interface Props {
  content: string;
  editable: boolean;
  onChange: (html: string) => void;
}

function EditorInner({ content, editable, onChange }: Props) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
    ],
    content,
    editable,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  useEffect(() => {
    if (editor) editor.setEditable(editable);
  }, [editor, editable]);

  useEffect(() => {
    if (editor && editor.getHTML() !== content) {
      editor.commands.setContent(content, { emitUpdate: false });
    }
  }, [content, editor]);

  if (!editor) {
    return <div className="p-10 text-center text-sm text-slate-400">Loading editor...</div>;
  }

  const btn = (active: boolean) =>
    `rounded-lg p-2 transition ${
      active
        ? "bg-emerald-100 text-emerald-700"
        : "text-slate-600 hover:bg-slate-100 disabled:opacity-40"
    }`;

  return (
    <div className="flex flex-col items-center">
      {/* Toolbar */}
      <div className="sticky top-16 z-20 mb-5 flex w-full max-w-3xl flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-xs">
        <div className="flex flex-wrap items-center gap-1">
          <button type="button" disabled={!editable} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className={btn(editor.isActive("heading", { level: 1 }))} title="Heading 1"><Heading1 className="h-4 w-4" /></button>
          <button type="button" disabled={!editable} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={btn(editor.isActive("heading", { level: 2 }))} title="Heading 2"><Heading2 className="h-4 w-4" /></button>
          <button type="button" disabled={!editable} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={btn(editor.isActive("heading", { level: 3 }))} title="H3"><Heading3 className="h-4 w-4" /></button>
          <span className="mx-1 h-4 w-px bg-slate-200" />
          <button type="button" disabled={!editable} onClick={() => editor.chain().focus().toggleBold().run()} className={btn(editor.isActive("bold"))} title="Bold"><Bold className="h-4 w-4" /></button>
          <button type="button" disabled={!editable} onClick={() => editor.chain().focus().toggleItalic().run()} className={btn(editor.isActive("italic"))} title="Italic"><Italic className="h-4 w-4" /></button>
          <button type="button" disabled={!editable} onClick={() => editor.chain().focus().toggleUnderline().run()} className={btn(editor.isActive("underline"))} title="Underline"><UnderlineIcon className="h-4 w-4" /></button>
          <span className="mx-1 h-4 w-px bg-slate-200" />
          <button type="button" disabled={!editable} onClick={() => editor.chain().focus().toggleBulletList().run()} className={btn(editor.isActive("bulletList"))} title="Bullet List"><List className="h-4 w-4" /></button>
          <button type="button" disabled={!editable} onClick={() => editor.chain().focus().toggleOrderedList().run()} className={btn(editor.isActive("orderedList"))} title="Numbered List"><ListOrdered className="h-4 w-4" /></button>
        </div>

        {!editable && (
          <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
            <Lock className="h-3.5 w-3.5" /> Read-Only Mode
          </span>
        )}
      </div>

      {/* Document Paper */}
      <div className={`w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12 ${!editable ? "bg-slate-50/70" : ""}`}>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

export default function DocEditor(props: Props) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="mx-auto min-h-[550px] w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-400">
        Loading editor...
      </div>
    );
  }

  return <EditorInner {...props} />;
}
