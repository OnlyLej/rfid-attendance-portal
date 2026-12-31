<div align="center">

<img src="app/icon.svg" alt="RFID Attendance Portal icon" width="120" />

# RFID Attendance Portal

### Tap. Log. Notify.

Real-time school attendance dashboard for Philippine schools, part of the **RIDAP** RFID attendance system.

[![Live Site](https://img.shields.io/badge/live-ridap.qzz.io-0ea5e9?style=for-the-badge)](https://ridap.qzz.io)
[![Demo](https://img.shields.io/badge/try-demo-22c55e?style=for-the-badge)](https://ridap.qzz.io/en/demo)

[![Build](https://img.shields.io/github/actions/workflow/status/OnlyLej/rfid-attendance-portal/node.js.yml?branch=main&style=for-the-badge&label=Build&logo=githubactions&logoColor=white)](https://github.com/OnlyLej/rfid-attendance-portal/actions/workflows/node.js.yml)
[![CodeQL](https://img.shields.io/github/actions/workflow/status/OnlyLej/rfid-attendance-portal/codeql.yml?branch=main&style=for-the-badge&label=CodeQL&logo=githubactions&logoColor=white)](https://github.com/OnlyLej/rfid-attendance-portal/actions/workflows/codeql.yml)
[![License](https://img.shields.io/badge/license-MIT-yellow?style=for-the-badge)](LICENSE)

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&style=for-the-badge)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black&style=for-the-badge)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white&style=for-the-badge)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-f38020?logo=cloudflare&logoColor=white&style=for-the-badge)
![Turso](https://img.shields.io/badge/database-Turso-4FF8D2?logo=turso&logoColor=black&style=for-the-badge)
![Vercel](https://img.shields.io/badge/deploy-Vercel-000000?logo=vercel&style=for-the-badge)
![Languages](https://img.shields.io/badge/languages-8-8b5cf6?style=for-the-badge)

![Stars](https://img.shields.io/github/stars/OnlyLej/rfid-attendance-portal?style=for-the-badge)
![Forks](https://img.shields.io/github/forks/OnlyLej/rfid-attendance-portal?style=for-the-badge)
![Issues](https://img.shields.io/github/issues/OnlyLej/rfid-attendance-portal?style=for-the-badge)
![Last commit](https://img.shields.io/github/last-commit/OnlyLej/rfid-attendance-portal?style=for-the-badge)

</div>

> [!WARNING]
> This system handles **students' personal data**. Before real-world use, get consent from parents or guardians and comply with the **Data Privacy Act of 2012 (RA 10173)**.

> [!CAUTION]
> **Never commit `.env.local`**, webhook URLs, or `WORKER_PROXY_SECRET`.

---

## 🧩 The Ecosystem

| Repo | What it does |
|---|---|
| **rfid-attendance-portal** (you are here) | Web dashboard for teachers and parents |
| [![API](https://img.shields.io/badge/repo-API-f38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://github.com/OnlyLej/ridap-api) | Cloudflare Worker backend and Messenger bot |
| [![ESP32](https://img.shields.io/badge/repo-ESP32-e7352c?style=for-the-badge&logo=espressif&logoColor=white)](https://github.com/OnlyLej/rfid-attendance-esp) | ESP32 firmware |
| [![PCB](https://img.shields.io/badge/repo-PCB-16a34a?style=for-the-badge&logo=kicad&logoColor=white)](https://github.com/OnlyLej/rfid-attendance-pcb) | PCB for the RFID attendance hardware |
| [![Messenger Bot](https://img.shields.io/badge/archived-Messenger_Bot-f38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://github.com/OnlyLej/rfid-attendance-cf-workers) | Old Messenger bot, now part of the API |
| [![Apps Script](https://img.shields.io/badge/archived-Apps_Script-4285F4?style=for-the-badge&logo=googleappsscript&logoColor=white)](https://github.com/OnlyLej/rfid-attendance-gs) | Old Apps Script backend, now part of the API |

```mermaid
flowchart LR
    PCB["🔌 PCB"] --- ESP["📟 ESP32"]
    ESP -->|tap logs| API["⚡ Worker API"]
    WEB["🖥️ Web Portal"] <--> API
    API <--> DB[("🗄️ Turso")]
    API <--> BOT(["💬 Messenger"])
    WEB --> USERS(["👩‍🏫 Teachers / Parents"])
```

> [!NOTE]
> This setup is on the `migration` branch. The `main` branch still uses the archived Apps Script backend.

---

## ✨ Features

**👩‍🏫 Teacher and Admin**
- Live stats, weekly and monthly charts, class comparisons
- Classroom monitor with per-class student status cards
- Filterable attendance logs with Excel export
- Reports, late alerts and student management
- Approval of parent alert requests

**🛠️ Admin only**
- Manual attendance entry
- User management

**👨‍👩‍👧 Parent**
- Attendance history for their linked child only
- Child profile, calendar and progress views
- Attendance rate, record counts, and Excel export

**🌏 Languages:** English, Tagalog, Cebuano, Ilocano, Hiligaynon, Waray, Kapampangan, Bikol

---

## 🚀 Quick Start

Requires Node.js 22.

```bash
git clone https://github.com/OnlyLej/rfid-attendance-portal.git
cd rfid-attendance-portal
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Environment Variables

| Variable | Required | Purpose |
|---|:---:|---|
| `WORKER_API_URL` | ✅ | Backend Worker URL |
| `WORKER_PROXY_SECRET` | ✅ | Shared with the Worker's `PROXY_SECRET` |
| `DISCORD_WEBHOOK_URL` | ➖ | Error notifications |
| `ERROR_REPORT_TOKEN` | ➖ | Server token for `/api/log-error` |
| `NEXT_PUBLIC_ERROR_REPORT_TOKEN` | ➖ | Client copy of the same token |

> [!NOTE]
> `.env.example` still lists the old `GOOGLE_APPS_SCRIPT_URL`. Use the names above.

> [!IMPORTANT]
> Anything prefixed `NEXT_PUBLIC_` is visible in the browser. Don't reuse that token anywhere else.

**Maintenance mode:** set `maintenanceMode` to `true` in Vercel Edge Config.

---

## 🧪 Mock API

No backend yet? Point the portal at the mock:

```env
WORKER_API_URL=https://rfid-mock-api.lejematienzo.workers.dev
```

| Username | Password | Role |
|---|---|---|
| `teacher1` | `test123` | Teacher |
| `parent1` | `test123` | Parent |

> [!NOTE]
> The mock returns static data and saves nothing. It may not cover newer pages.

---

## 🔗 API Routes

| Route | Method | Description |
|---|---|---|
| `/api/auth` | `POST` | Log in with `username` and `password`, returns `sessionToken` |
| `/api/proxy` | `GET` / `POST` | Forwards requests to the Worker |
| `/api/log-error` | `POST` | Rate-limited error reports to Discord |

Send the token in the `X-Session-Token` header. Only `getPublicLiveStats` and `logout` skip it.

```http
GET /api/proxy?action=getDashboardStats&startDate=2026-01-01&endDate=2026-01-31
X-Session-Token: <token>
```

| Action | Returns |
|---|---|
| `getDashboardStats` | Students, logs, and stats for a date range |
| `getClasses` | Class and section names |
| `getPublicLiveStats` | Public live stats |

---

## 🔐 Sessions and Time

- Tokens are created and validated by the Worker, and kept in `sessionStorage`
- Sessions expire after **30 minutes of inactivity**
- Backend timestamps are Philippine Time (UTC+8), e.g. `2026-01-15 07:14:00`
- Late cutoff is **7:00 AM PHT** (`LATE_HOUR` in `app/_lib/data.js`)
- With full cookie consent, display timezone comes from `ipapi.co` (cached 24h); otherwise from the browser

---

## 📄 License

[MIT](LICENSE) © 2026 Lej

<div align="center">

**Built with ❤️**

⭐ Star the repos, please :]

</div>
