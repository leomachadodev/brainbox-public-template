# 🧠 BrainBox — Workspace OS

**Organize your digital world. Stop managing tabs. Start organizing your digital environment.**

> Transform every tool, resource, and piece of knowledge into a **Live App** organized inside a **Space**.

---

## ✨ What is BrainBox?

BrainBox is a personal Workspace OS designed to replace browser tab chaos with a structured, intelligent workspace.

Instead of managing dozens of tabs, BrainBox lets you:
- 📦 Organize tools by context in **Spaces**
- 🔗 Add resources as **Live Apps**
- 📊 Access them instantly from a beautiful dashboard
- 🎯 Keep everything organized and searchable

### The Hierarchy

```
Dashboard
  └── Space (Project context)
       └── Live App (Tool, resource, or knowledge)
            └── Native Screen (Display)
```

---

## 🎯 Key Features

### Workspace Management
✅ Create & manage unlimited Spaces  
✅ Organize tools by project or context  
✅ Add visual covers & branding  
✅ Favorite, archive, and manage resources  
✅ Duplicate and move Live Apps  
✅ Full rename and organization system  

### Supported Live App Types
- 🔗 GitHub Repository
- 🌐 Website / URL
- 📄 Site / Documentation
- 🛠 Framework / Method
- 💡 Skill / Learning Resource
- 📹 Video / YouTube
- 📚 Course / Document
- 📰 RSS Feed / News
- 📄 PDF
- 🔌 API
- ✨ Prompt / Template
- ➕ And more...

### Security & Privacy
🔐 Email/Password & Google Auth  
🔐 Multi-user architecture  
🔐 Row Level Security (RLS)  
🔐 Each user sees only their own data  
🔐 No data sharing between users  

---

## 🏗️ Architecture

```
User Dashboard
  ├── Product Development Space
  │    ├── GitHub Repository
  │    ├── Product Documentation
  │    ├── UX Research Notes
  │    └── API Documentation
  │
  ├── Learning Space
  │    ├── Course
  │    ├── Tutorial Video
  │    └── Documentation
  │
  └── Reference Space
       ├── Design System
       ├── Component Library
       └── Code Snippets
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui · Vite |
| **Framework** | TanStack Start · File-based routing · Server functions |
| **Backend** | Supabase · PostgreSQL · Authentication · Storage |
| **Database** | Row Level Security (RLS) · User-specific data isolation |
| **Deployment** | Cloudflare Workers · Vercel · Any React host |

---

## 📊 Data Model

| Table | Purpose |
|---|---|
| `profiles` | User profile information |
| `spaces` | User workspace contexts |
| `live_apps` | Tools & resources inside spaces |
| `history_entries` | Recently visited screens |

**Security:** All tables protected by Supabase Row Level Security.

---

## 🚀 Quick Start

### 1️⃣ Clone Repository
```bash
git clone https://github.com/leomachadodev/brainbox-public-template.git
cd brainbox-public-template
```

### 2️⃣ Install Dependencies
```bash
npm install
# or
bun install
```

### 3️⃣ Configure Environment
```bash
cp .env.example .env
```

Add your Supabase credentials:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
APP_USER_CONNECTION_KEY_SECRET=your_secret
```

### 4️⃣ Setup Database
```bash
# Apply migrations
npm run db:migrate
```

### 5️⃣ Run Locally
```bash
npm run dev
```

Open: **http://localhost:5173**

---

## 🔐 Security Best Practices

✅ No production credentials in repo  
✅ No personal data included  
✅ `.env` files are ignored  
✅ Each installation uses isolated Supabase backend  
✅ Database access protected by RLS  

**Never commit:**
```
.env
.env.local
.env.production
```

---

## 📁 Project Structure

```
brainbox/
├── src/
│   ├── components/       # React components
│   ├── routes/          # TanStack Start routes
│   ├── integrations/    # External integrations
│   ├── server/          # Server functions
│   └── lib/             # Utilities & helpers
├── supabase/
│   ├── migrations/      # Database migrations
│   └── config.toml      # Supabase config
├── public/              # Static assets
└── README.md
```

---

## 🛠️ Development

Extend BrainBox with:
- 🤖 New Live App providers
- 🔌 Additional integrations
- 🧠 AI assistants
- ⚙️ Automation workflows
- 🎨 Custom workspace modules
- 🔑 New authentication providers

---

## 🤝 Contributing

1. Fork this repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m "Add amazing feature"`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

MIT License © 2026 [Leonardo Machado](https://github.com/leomachadodev)

---

## 🌟 Philosophy

**Stop collecting tabs. Start organizing your digital environment.**

BrainBox is built on the belief that knowledge workers need better tools to manage their digital life. Every feature prioritizes:

- 🎯 Simplicity & clarity
- 🔒 Security & privacy
- ⚡ Speed & efficiency
- 🎨 Beautiful design
- 🧠 Intelligent organization

---

## 📞 Support

Questions? Check the documentation or open an issue on GitHub.

**Made with ❤️ by [Leonardo Machado](https://linkedin.com/in/leomachado-dev)**

---

![BrainBox](https://img.shields.io/badge/BrainBox-Workspace%20OS-3366FF?style=for-the-badge)
![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
