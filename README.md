# 🧠 BrainBox — Workspace OS

BrainBox is a personal Workspace OS designed to organize digital tools, resources, and knowledge in a structured workspace.

Instead of managing dozens of browser tabs, BrainBox transforms every resource into a **Live App** organized inside a **Space**.

The system replaces the traditional tab-based workflow with a hierarchy:

```
Space
 └── Live App
      └── Native Screen
```

Each Live App represents a tool, resource, or piece of knowledge that lives inside your workspace.

---

# ✨ Features

## Workspace Management

- Create and manage Spaces
- Organize tools by context
- Add covers and visual identity
- Favorite and archive resources
- Duplicate and move Live Apps
- Rename and manage workspace items

## Live Apps

Supported app types:

- GitHub Repository
- Website / URL
- Site
- Framework
- Method
- Skill
- Document
- Video
- Course
- RSS Feed
- YouTube
- PDF
- API
- Prompt
- Other resources

## User System

- Email/password authentication
- Google authentication
- Multi-user architecture
- Private user data
- Row Level Security (RLS)

Each user only has access to their own:

- Spaces
- Live Apps
- History
- Preferences

---

# 🏗 Architecture

```
Home Dashboard

 └── Space
      └── Live App
            └── Native Screen
```

Example:

```
Product Development Space

 ├── GitHub Repository
 ├── Product Documentation
 ├── UX Research Notes
 ├── API Documentation
 └── Learning Resources
```

BrainBox works as a personal operating system for organizing digital workflows, tools, and knowledge.

---

# 🧩 Stack

## Frontend

- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui
- Vite

## Full Stack Framework

- TanStack Start
- File-based routing
- Server functions

## Backend

- Supabase
- PostgreSQL
- Authentication
- Storage
- Row Level Security

## Deployment

Compatible with:

- Cloudflare Workers
- Vercel
- Other React hosting platforms

---

# 🗄 Data Model

| Table | Purpose |
|---|---|
| profiles | User profile information |
| spaces | User workspace contexts |
| live_apps | Applications and resources inside spaces |
| history_entries | Recently visited screens |

All tables use Supabase Row Level Security.

Example:

```
User A

 ├── Space A
 │     ├── Live App
 │     └── Live App
 │
User B

 ├── Space B
       ├── Live App
       └── Live App
```

Users cannot access other users' data.

---

# 🚀 Installation

## 1. Clone repository

```bash
git clone https://github.com/leomachadodev/brainbox-public-template.git

cd brainbox-public-template
```

---

## 2. Install dependencies

Using npm:

```bash
npm install
```

or using bun:

```bash
bun install
```

---

## 3. Configure environment variables

Create your local environment file:

```bash
cp .env.example .env
```

Configure your own Supabase project:

```env
# Supabase

SUPABASE_PROJECT_ID=
SUPABASE_PUBLISHABLE_KEY=
SUPABASE_URL=

# Frontend (Vite)

VITE_SUPABASE_PROJECT_ID=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_SUPABASE_URL=

# Backend / Server only

SUPABASE_SERVICE_ROLE_KEY=

# Encryption

APP_USER_CONNECTION_KEY_SECRET=

# Optional integrations

LOVABLE_API_KEY=
```

---

# 🗃 Database Setup

This repository does not include any production database.

Each installation requires its own Supabase project.

Run the migrations located at:

```
supabase/migrations/
```

After configuring your Supabase project, apply the database migrations.

---

# ▶️ Run locally

Start development server:

```bash
npm run dev
```

or:

```bash
bun run dev
```

Open:

```
http://localhost:5173
```

---

# 🔐 Security

This repository follows these principles:

- No production credentials included
- No personal data included
- `.env` files are ignored
- Each installation uses its own Supabase backend
- Database access protected by Row Level Security

Never commit:

```
.env
.env.local
.env.production
```

---

# 📂 Project Structure

```
brainbox/

├── src/
│   ├── components/
│   ├── routes/
│   ├── integrations/
│   ├── server/
│   └── lib/
│
├── supabase/
│   ├── migrations/
│   └── config.toml
│
├── public/
│
├── package.json
└── README.md
```

---

# 🛠 Development

The project can be extended with:

- New Live App providers
- Additional integrations
- AI assistants
- Automation workflows
- Custom workspace modules
- New authentication providers

---

# 🤝 Contributing

Contributions are welcome.

Steps:

1. Fork this repository

2. Create a feature branch:

```bash
git checkout -b feature/new-feature
```

3. Commit changes:

```bash
git commit -m "Add new feature"
```

4. Push branch:

```bash
git push origin feature/new-feature
```

5. Open a Pull Request

---

# 📄 License

MIT License

Copyright (c) 2026 leomachadodev

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files, to deal in the Software
without restriction, including without limitation the rights to use, copy,
modify, merge, publish, distribute, sublicense, and/or sell copies of the Software.

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.

---

# ⭐ About

BrainBox is an experiment in creating a personal operating system for knowledge, tools, and digital workflows.

The idea is simple:

**Stop collecting tabs. Start organizing your digital environment.**
