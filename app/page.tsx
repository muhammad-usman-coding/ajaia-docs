"use client";

import { useState, useEffect, useRef } from "react";
import mammoth from "mammoth";
import DocEditor from "@/components/DocEditor";
import {
  FileText,
  Plus,
  Upload,
  Share2,
  Trash2,
  Copy,
  Check,
  X,
} from "lucide-react";

type Role = "owner" | "editor" | "viewer";

interface DocItem {
  id: string;
  title: string;
  content: string;
  linkRole: "viewer" | "editor";
  collaborators: { email: string; role: "editor" | "viewer" }[];
}

const defaultDocs: DocItem[] = [
  {
    id: "welcome-doc",
    title: "Project Brief & Notes",
    content:
      "<h1>Project Brief</h1><p>Start typing here, format text using the toolbar above, or import a <strong>.txt</strong>, <strong>.md</strong>, or <strong>.docx</strong> file.</p><ul><li>Use <strong>Share</strong> to copy a Viewer or Editor link.</li><li>Switch roles from the top bar to test permissions.</li></ul>",
    linkRole: "viewer",
    collaborators: [{ email: "team@ajaia.ai", role: "editor" }],
  },
];

export default function HomePage() {
  const [docs, setDocs] = useState<DocItem[]>(defaultDocs);
  const [activeId, setActiveId] = useState("welcome-doc");
  const [role, setRole] = useState<Role>("owner");
  const [shareOpen, setShareOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"editor" | "viewer">("editor");
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Load saved docs + check URL params (?doc=...&role=...)
  useEffect(() => {
    const saved = localStorage.getItem("ajaia_docs_simple");
    let list = defaultDocs;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) {
          list = parsed;
          setDocs(parsed);
        }
      } catch { }
    }

    const params = new URLSearchParams(window.location.search);
    const docParam = params.get("doc");
    const roleParam = params.get("role") as Role | null;

    if (docParam && list.some((d) => d.id === docParam)) setActiveId(docParam);
    else setActiveId(list[0].id);

    if (roleParam && ["owner", "editor", "viewer"].includes(roleParam)) {
      setRole(roleParam);
    }
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    localStorage.setItem("ajaia_docs_simple", JSON.stringify(docs));
  }, [docs]);

  const activeDoc = docs.find((d) => d.id === activeId) || docs[0];
  const canEdit = role === "owner" || role === "editor";
  const isOwner = role === "owner";

  const notify = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 3500);
  };

  // 1. Create new blank doc
  const createNewDoc = () => {
    const newDoc: DocItem = {
      id: `doc-${Date.now()}`,
      title: "Untitled Document",
      content: "<p></p>",
      linkRole: "viewer",
      collaborators: [],
    };
    setDocs([newDoc, ...docs]);
    setActiveId(newDoc.id);
    setRole("owner");
    notify("New document created.");
  };

  // 2. Upload .txt, .md, .docx
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    const ext = file.name.split(".").pop()?.toLowerCase();

    if (!ext || !["txt", "md", "docx"].includes(ext)) {
      notify("Unsupported file! Only .txt, .md, and .docx are allowed.");
      return;
    }

    try {
      let html = "<p></p>";
      if (ext === "docx") {
        const buffer = await file.arrayBuffer();
        const res = await mammoth.convertToHtml({ arrayBuffer: buffer });
        html = res.value || "<p></p>";
      } else {
        const text = await file.text();
        html = text
          .split(/\r?\n/)
          .map((line) => {
            if (line.startsWith("### ")) return `<h3>${line.slice(4)}</h3>`;
            if (line.startsWith("## ")) return `<h2>${line.slice(3)}</h2>`;
            if (line.startsWith("# ")) return `<h1>${line.slice(2)}</h1>`;
            return line.trim() ? `<p>${line}</p>` : "";
          })
          .join("");
      }

      const uploaded: DocItem = {
        id: `doc-${Date.now()}`,
        title: file.name.replace(/\.(txt|md|docx)$/i, ""),
        content: html,
        linkRole: "viewer",
        collaborators: [],
      };
      setDocs([uploaded, ...docs]);
      setActiveId(uploaded.id);
      setRole("owner");
      notify(`Uploaded "${file.name}" successfully.`);
    } catch {
      notify("Error reading file. Please try a valid document.");
    }
  };

  // 3. Copy Shareable Link
  const copyShareUrl = () => {
    const url = `${window.location.origin}/?doc=${activeDoc.id}&role=${activeDoc.linkRole}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 4. Add Collaborator (Owner only)
  const addCollaborator = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner || !email.includes("@")) return;
    setDocs(
      docs.map((d) =>
        d.id === activeDoc.id
          ? {
            ...d,
            collaborators: [
              ...d.collaborators,
              { email: email.trim(), role: inviteRole },
            ],
          }
          : d
      )
    );
    setEmail("");
    notify("Collaborator added.");
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <FileText className="h-5 w-5" />
            </div>
            <input
              type="text"
              value={activeDoc.title}
              placeholder="Untitled Document"
              disabled={!canEdit}
              onChange={(e) =>
                setDocs(
                  docs.map((d) =>
                    d.id === activeDoc.id ? { ...d, title: e.target.value } : d
                  )
                )
              }
              onBlur={() => {
                if (!activeDoc.title.trim()) {
                  setDocs(
                    docs.map((d) =>
                      d.id === activeDoc.id ? { ...d, title: "Untitled Document" } : d
                    )
                  );
                }
              }}
              className="rounded-lg border border-transparent px-2 py-1 text-base font-bold hover:border-slate-200 focus:border-emerald-500 focus:outline-none disabled:bg-transparent"
            />

          </div>

          <div className="flex items-center gap-2">
            {/* Role Switcher */}
            <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
              {(["owner", "editor", "viewer"] as Role[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`rounded-lg px-2.5 py-1 font-semibold capitalize ${role === r
                      ? "bg-white text-emerald-700 shadow-2xs"
                      : "text-slate-600"
                    }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <Share2 className="h-3.5 w-3.5" /> Share
            </button>
          </div>
        </div>
      </header>

      {/* Role Status Banner */}
      {role !== "owner" && (
        <div className="border-b border-amber-200 bg-amber-50 py-1.5 text-center text-xs font-medium text-amber-800">
          Current Permission: <strong className="uppercase">{role}</strong> —{" "}
          {role === "viewer"
            ? "You can only view this document."
            : "You can edit content, but only Owner can change Share settings."}
        </div>
      )}

      {/* Toast Message */}
      {message && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          {message}
        </div>
      )}

      {/* Main Layout */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="h-fit space-y-3 rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={createNewDoc}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" /> New Doc
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Upload className="h-4 w-4 text-emerald-600" /> Upload
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.md,.docx"
              onChange={handleUpload}
              className="hidden"
            />
          </div>
          <p className="text-center text-[11px] text-slate-400">
            .txt, .md, .docx supported
          </p>

          <div className="space-y-1 border-t border-slate-100 pt-3">
            {docs.map((doc) => (
              <div
                key={doc.id}
                onClick={() => setActiveId(doc.id)}
                className={`flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs ${doc.id === activeDoc.id
                    ? "bg-emerald-50 font-semibold text-emerald-700"
                    : "hover:bg-slate-50"
                  }`}
              >
                <span className="truncate">{doc.title}</span>
                {isOwner && docs.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const filtered = docs.filter((d) => d.id !== doc.id);
                      setDocs(filtered);
                      if (activeId === doc.id) setActiveId(filtered[0].id);
                    }}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </aside>

        {/* Editor */}
        <main className="lg:col-span-9">
          <DocEditor
            content={activeDoc.content}
            editable={canEdit}
            onChange={(html) =>
              setDocs(
                docs.map((d) =>
                  d.id === activeDoc.id ? { ...d, content: html } : d
                )
              )
            }
          />
        </main>
      </div>

      {/* Share Modal */}
      {shareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-sm font-bold">
                Share &ldquo;{activeDoc.title}&rdquo;
              </h3>
              <button onClick={() => setShareOpen(false)}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>

            {!isOwner && (
              <p className="mt-3 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-800">
                Only the <strong>Owner</strong> can invite people or change link
                permissions.
              </p>
            )}

            <form onSubmit={addCollaborator} className="mt-4 flex gap-2">
              <input
                type="email"
                placeholder="Collaborator email..."
                value={email}
                disabled={!isOwner}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
              />
              <select
                value={inviteRole}
                disabled={!isOwner}
                onChange={(e) =>
                  setInviteRole(e.target.value as "editor" | "viewer")
                }
                className="rounded-xl border border-slate-200 px-2 py-1.5 text-xs"
              >
                <option value="editor">Editor</option>
                <option value="viewer">Viewer</option>
              </select>
              <button
                type="submit"
                disabled={!isOwner}
                className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
              >
                Add
              </button>
            </form>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span>Muhammad Usman (You)</span>
                <span className="font-semibold text-emerald-700">Owner</span>
              </div>
              {activeDoc.collaborators.map((c, i) => (
                <div
                  key={i}
                  className="flex justify-between rounded-lg border px-3 py-2"
                >
                  <span>{c.email}</span>
                  <span className="capitalize text-slate-500">{c.role}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between border-t pt-4 text-xs">
              <span className="font-medium">Shared Link Access:</span>
              <select
                value={activeDoc.linkRole}
                disabled={!isOwner}
                onChange={(e) =>
                  setDocs(
                    docs.map((d) =>
                      d.id === activeDoc.id
                        ? {
                          ...d,
                          linkRole: e.target.value as "viewer" | "editor",
                        }
                        : d
                    )
                  )
                }
                className="rounded-xl border border-slate-200 px-2.5 py-1.5 font-semibold"
              >
                <option value="viewer">Viewer (Read-Only)</option>
                <option value="editor">Editor (Can Edit)</option>
              </select>
            </div>

            <div className="mt-4 flex justify-between">
              <button
                onClick={copyShareUrl}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" /> Copy Share Link
                  </>
                )}
              </button>
              <button
                onClick={() => setShareOpen(false)}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
