# 🚀 Road to Offer — Daily Preparation Tracker

> A modern, high-performance personal preparation tracker & offer dashboard built with Next.js 16, React 19, Drizzle ORM, and PGlite.

![Next.js](https://img.shields.io/badge/Next.js_16-black?style=for-the-badge&logo=nextdotjs)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

---

## ✨ Features

- 📅 **Day-by-Day Tracking**: Organize daily study targets for DSA, System Design, Backend, Core CS (OS, CN, DBMS), GenAI, and Aptitude.
- 🎨 **10 Custom UI Themes**: Built-in theme switcher (`next-themes`) supporting **Warm Coffee**, **Greyish White**, **Pure Light**, **Midnight Dark**, **Matcha Emerald**, **Cyber Neon**, **Oceanic Blue**, **Sakura Blossom**, **Amber Sunset**, and **Nordic Frost**.
- ⚡ **Zero-Config Embedded Database**: Powered by `@electric-sql/pglite` for instant zero-setup local persistence, with automatic seamless switching to PostgreSQL if `DATABASE_URL` is configured.
- 🔥 **Streak & Progress Analytics**: Automatic tracking of active daily preparation streaks, best streaks, completion rates, weekly performance charts, and category breakdown.
- 🔍 **Global Instant Search**: Search topics, problem numbers, notes, and categories instantly across your entire preparation history.
- 🎯 **Role-Based Prep Filtering**: Organize and review target topics tagged for Software Engineer, Backend Developer, AI Engineer, Full Stack, and custom job roles.
- 📝 **Rich Daily Notes**: Attach per-day research notes, key interview takeaways, and code snippets.

---

## 🎨 Themes Included

| Theme Name | Description | Key Swatches |
| :--- | :--- | :--- |
| ☕ **Warm Coffee** | Rich roasted espresso, warm latte & cream background | `#f5efe6` / `#3c2a21` |
| ◽ **Greyish White** | Minimalist clean slate & soft silver-grey background | `#eef2f6` / `#1e293b` |
| ✨ **Pure Light** | High-contrast monochrome light mode | `#fafafa` / `#18181b` |
| 🌙 **Midnight Dark** | Deep obsidian dark mode with subtle zinc borders | `#09090b` / `#f4f4f5` |
| 🌿 **Matcha Emerald** | Calming botanical green & deep forest emerald | `#f0fdf4` / `#064e3b` |
| 🌌 **Cyber Neon** | Deep purple synthwave aesthetic with electric neon highlights | `#0f0d1b` / `#7c3aed` |
| 🌊 **Oceanic Blue** | Crisp ice blue background with deep Atlantic navy accents | `#f0f9ff` / `#0369a1` |
| 🌸 **Sakura Blossom** | Soft rose pink hues with warm berry accents | `#fff1f2` / `#9f1239` |
| 🍁 **Amber Sunset** | Cozy terracotta, warm sand, and burnt honey tones | `#fffbe6` / `#b45309` |
| 🪨 **Nordic Frost** | Cool Scandinavian frosted slate & arctic blue undertones | `#eef2f7` / `#2e3440` |

---

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router + Turbopack)
- **UI & Components**: React 19, Lucide Icons, Recharts, Sonner Toasts
- **Styling**: Tailwind CSS v4, Vanilla CSS variables, `next-themes`
- **Database & ORM**: Drizzle ORM, `@electric-sql/pglite` (embedded WASM Postgres), `node-postgres`
- **Validation**: Zod schema validation

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Aslam554/daily-tracker.git
cd daily-tracker
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> 💡 **No Database Setup Required**: The app uses `@electric-sql/pglite` out-of-the-box and stores data locally in `./.pgdata`.

---

## 🗄️ Optional Database Setup (PostgreSQL / Neon)

If you prefer using an external PostgreSQL database (e.g. Neon, Supabase, or local Postgres), create a `.env.local` file:

```env
DATABASE_URL=postgres://user:password@localhost:5432/tracker
```

Drizzle kit commands:

```bash
# Push schema changes
npm run db:push

# Launch Drizzle Studio
npm run db:studio
```

---

## 📂 Project Structure

```text
tracker/
├── src/
│   ├── actions/          # Server actions (days, tasks, notes, categories, roles)
│   ├── app/              # Next.js App Router pages (today, all-days, role-wise, analytics, settings)
│   ├── components/       # UI components (tracker cards, dialogs, navbar, theme-selector)
│   ├── db/               # Database client setup, migrations, and Drizzle schema
│   └── lib/              # Utility functions & streak calculation logic
├── .pgdata/              # Embedded PGlite local database storage (git-ignored)
├── drizzle.config.ts     # Drizzle Kit configuration
└── next.config.ts        # Next.js configuration
```

---

## 📜 License

MIT License. Free for personal preparation and tracking!
