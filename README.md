# Ajaia Docs — Lightweight Collaborative Document Workspace

A Google Docs-inspired rich-text document editor and workspace built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Tiptap**, and **Mammoth.js**.

## Key Features
- **Rich-Text Editor:** Supports H1, H2, H3 headings, Bold, Italic, Underline, Bullet Lists, and Numbered Lists with real-time `localStorage` auto-save.
- **Document Management:** Create blank documents, rename titles inline, switch across documents, and delete owned documents.
- **Multi-Format File Import:** Upload `.txt`, `.md`, and `.docx` files directly into editable documents with validation for unsupported formats.
- **Role-Based Access Control & Sharing:** Invite collaborators (`Editor` / `Viewer`), configure general link permissions, copy shareable URLs (`?doc=...&role=...`), and test `Owner`, `Editor`, and `Viewer` (read-only) enforcement.

## Tech Stack
- **Framework:** Next.js 16 (App Router) & React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS & Lucide Icons
- **Editor Engine:** Tiptap (`@tiptap/react`, `@tiptap/starter-kit`)
- **File Parsing:** Mammoth.js (`.docx` to HTML) & custom Markdown/Text parser
- **Persistence:** Browser `localStorage` + URL query state

## Local Setup
```bash
npm install
npm run dev
