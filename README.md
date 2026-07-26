# BrainBox — Workspace OS

BrainBox is a personal **Workspace OS**: instead of hoarding browser tabs, every
tool becomes a **Live App** organized inside a **Space**. It replaces the
tab-strip mental model with a two-level hierarchy — **Space → Live App → Native
Screen** — where each app opens *inside* the workspace.

> **Portfolio project.** The source lives on GitHub, but user data
> (spaces, apps, uploaded covers) lives in the backend database and is scoped
> to each account via row-level security. Nothing in this repository contains
> personal data.

## Architecture

```text
Home (Dashboard)
 └─ Space           # a work context, with a cover image
     └─ Live App    # GitHub repo, URL, RSS, YouTube, doc, prompt…
         └─ Native Screen  # opens embedded, never in a new tab
```

Live App types include: GitHub, URL, Site, Framework, Method, Skill, Document,
Video, Course, RSS, YouTube, PDF, API, Prompt, Other.

## Features

- **Multi-user** with email/password and Google sign-in
- **Private by user** — each account only sees its own Spaces and Live Apps (Postgres RLS)
- **Full CRUD** on Spaces and Live Apps (create, edit, delete, duplicate, move, favorite, archive, rename)
- **Cover uploads** on Space cards and Live App thumbnails, via hover overlay
- **Automatic GitHub metadata** — paste a repo URL and stars/forks/language/description/avatar are fetched from the public API
- **Live indicator** on GitHub apps — polls `updated_at` and flags activity since your last visit
- **Global search**, **Favorites**, **History**, **Notifications** views
- **Dark, minimalist UI** in the spirit of Linear / Arc

## Stack

- **[TanStack Start](https://tanstack.com/start)** — full-stack React 19 framework with file-based routing and server functions
- **[Lovable Cloud](https://docs.lovable.dev/features/cloud)** (Supabase under the hood) — Postgres + Auth + Storage
- **TypeScript**, **React 19**, **Tailwind CSS v4**, **shadcn/ui**
- **Vite 7** build, deployed on Cloudflare Workers via Lovable

## Data model

| Table              | Purpose                                                     |
| ------------------ | ----------------------------------------------------------- |
| `profiles`         | Display name / avatar / connection flags per user           |
| `spaces`           | User-owned contexts (name, description, accent, cover URL)  |
| `live_apps`        | Apps inside a space (type, url, image, favorite, featured…) |
| `history_entries`  | Recently visited app screens                                |

Every table has RLS enabled and policies scoped to `auth.uid()`. There is no
public read path for user data.

## Local development

```sh
git clone <this-repo>
cd <this-repo>
bun install       # or npm install
bun run dev
```

The app expects the Lovable Cloud env vars (`VITE_SUPABASE_URL`,
`VITE_SUPABASE_PUBLISHABLE_KEY`) — they are injected by the Lovable
environment. For a local backend, point them at your own Supabase project and
run the migrations in `supabase/migrations/`.

## Configuração

1. Clone o projeto

2. Crie o arquivo de ambiente:

cp .env.example .env

3. Configure suas próprias credenciais do Supabase

4. Instale as dependências:

npm install

5. Rode o projeto:

npm run dev

## Build with Lovable

This project is built and maintained via [Lovable](https://lovable.dev). Open
the [Lovable editor](https://lovable.dev/projects/c59cbecf-ea28-4a52-9cdf-7a004f61a3f9)
to continue building. Changes made in Lovable sync to this repository automatically.
