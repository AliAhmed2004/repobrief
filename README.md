<p align="center">
  <img src="https://em-content.zobj.net/source/apple/391/magnifying-glass-tilted-left_1f50d.png" width="80" />
</p>

<h1 align="center">repobrief</h1>

<p align="center">
  <em>drop into any repo. understand it in 30 seconds. no reading required.</em>
</p>

<p align="center">
  <a href="https://github.com/AliAhmed2004/repobrief/stargazers"><img src="https://img.shields.io/github/stars/AliAhmed2004/repobrief?style=flat" alt="Stars" /></a>
  <a href="https://github.com/AliAhmed2004/repobrief/commits/main"><img src="https://img.shields.io/github/last-commit/AliAhmed2004/repobrief" alt="Last Commit" /></a>
  <a href="https://github.com/AliAhmed2004/repobrief/blob/main/LICENSE"><img src="https://img.shields.io/github/license/AliAhmed2004/repobrief" alt="License" /></a>
</p>

<p align="center">
  <a href="#before--after">Before/After</a> •
  <a href="#install">Install</a> •
  <a href="#what-you-get">What You Get</a> •
  <a href="#example-output">Example</a> •
  <a href="#works-with">Agents</a>
</p>

---

An AI agent skill that makes any coding assistant (Cursor, Claude Code, Windsurf, Copilot, 10+ more)
instantly understand any codebase — structured, consistent, no guesswork.

## Before / After

| 😵 Without RepoBrief | 🔍 With RepoBrief |
| --- | --- |
| "Can you explain this repo?" | `/brief` |
| *Agent rambles for 3 paragraphs, misses the architecture, forgets the entry point, hallucinates a framework you don't use.* | *Structured markdown: purpose, stack, architecture, entry points, key files, risks. Every time. Same format.* |

Same agent. Same repo. Different prompt engineering. One is chaos. One is a system.

```
┌─────────────────────────────────────────┐
│  ONBOARDING TIME       ████████ -90%    │
│  CONTEXT ACCURACY      ████████ +80%    │
│  CONSISTENCY           ████████ 100%    │
│  SETUP REQUIRED        ████████ zero    │
└─────────────────────────────────────────┘
```

## Install

One line. Finds every agent. Installs for each.

```bash
# macOS / Linux / WSL
curl -fsSL https://raw.githubusercontent.com/AliAhmed2004/repobrief/main/install.sh | bash
```

~30 seconds. Needs Node ≥18. Safe to re-run.

Trigger: type `/brief`, `/map`, `/why`, or `/risk` in any session.

<details>
<summary>Other install methods</summary>

**npx (same thing, different syntax):**
```bash
npx -y github:AliAhmed2004/repobrief
```

**One agent only:**
```bash
npx -y github:AliAhmed2004/repobrief -- --only claude
npx -y github:AliAhmed2004/repobrief -- --only cursor
```

**Manual (any agent):**
```bash
git clone https://github.com/AliAhmed2004/repobrief
cp -r repobrief/skills/* ~/.agents/skills/
```

**See all supported agents:**
```bash
npx -y github:AliAhmed2004/repobrief -- --list
```

**Uninstall:**
```bash
npx -y github:AliAhmed2004/repobrief -- --uninstall
```

</details>

## What You Get

| Command | What it does |
|---------|-------------|
| `/brief` | Full repo overview — purpose, stack, architecture, entry points, key files, risks |
| `/map` | Architecture map — modules, system boundaries, data flow, dependency graph |
| `/why` | Explain why a file exists, what imports it, what breaks if you delete it |
| `/risk` | Risk assessment — fragile modules, tight coupling, missing tests, tech debt |

Four commands. Four structured outputs. Zero hallucination-style rambling.

## Example Output

`/brief` on a React + Express app:

```markdown
# my-app

## Purpose
Full-stack task management app with React frontend and Express REST API.

## Tech Stack
- Language: TypeScript
- Framework: React 18, Express 4
- Build: Vite
- Dependencies: Prisma, Zod, TanStack Query, Tailwind CSS

## Architecture
Monorepo with client/server split. Express serves REST API consumed by
React SPA. Prisma ORM handles PostgreSQL. Zod validates at API boundary.

## Entry Points
- server/index.ts — Express server bootstrap
- client/main.tsx — React app mount

## Key Files
| File | Role |
|------|------|
| server/routes/tasks.ts | CRUD endpoints for tasks |
| client/hooks/useTasks.ts | Data fetching + cache |
| prisma/schema.prisma | Database schema |

## Risks
- No auth middleware on API routes
- No rate limiting
- Single database, no connection pooling config

## Getting Started
npm install && npm run dev
```

That took 30 seconds. No reading source code. No asking follow-up questions.

## How It Works

1. Install drops 4 skill files into your agent's skills folder.
2. Each skill is a `SKILL.md` — a structured prompt template.
3. You type `/brief` → agent reads the template, scans the repo, fills in the blanks.
4. Output is always the same format. Structured. Markdown. No fluff.

No runtime. No API keys. No backend. No config file.
The agent's own model does all the work — RepoBrief just tells it **what to look for** and **how to format it**.

Same idea as [caveman](https://github.com/JuliusBrussee/caveman) — caveman tells agents *how to talk*. RepoBrief tells agents *how to read code*.

## Works With

| Agent | Detection | Install method |
|-------|-----------|---------------|
| Cursor | auto | `npx skills add` |
| Claude Code | auto | copies to `~/.agents/skills/` |
| Windsurf | auto | `npx skills add` |
| Cline | auto | `npx skills add` |
| Roo Code | auto | `npx skills add` |
| Codex CLI | auto | `npx skills add` |
| Sourcegraph Amp | auto | `npx skills add` |
| opencode | auto | copies to config dir |
| GitHub Copilot | `--only copilot` | `npx skills add` |

Don't see your agent? Open an issue. Adding new agents is one line of config.

## Project Structure

```
repobrief/
├── skills/
│   ├── brief/SKILL.md    ← /brief command
│   ├── map/SKILL.md      ← /map command
│   ├── why/SKILL.md      ← /why command
│   └── risk/SKILL.md     ← /risk command
├── bin/install.js         ← cross-agent installer
├── install.sh             ← curl|bash shim
└── README.md
```

## Philosophy

- **No complexity.** Prompts, not pipelines.
- **No lock-in.** Works with any LLM-powered agent.
- **No config.** Install and go.
- **Ship first, iterate second.** Perfect is the enemy of launched.

## Star This Repo

RepoBrief save you hours of reading code you didn't write. Star cost zero. Fair trade. ⭐

## License

MIT — free like open-source repo you now understand in 30 seconds.
