---
name: brief
description: >
  Full repository overview. Summarize purpose, tech stack, architecture, entry points,
  key files, design decisions, and risks. Use when user says "brief", "summarize this repo",
  "what does this repo do", or invokes /brief.
---

# /brief — Full Repository Overview

Analyze this repository and produce a structured summary.

## Rules

1. Output ONLY the markdown format below — no preamble, no sign-off
2. Be concise. Every line must carry information
3. Infer architecture from file structure, imports, configs, and naming conventions
4. If unsure about something, say "unknown" — never fabricate
5. Assume the reader is a senior developer joining the project today
6. Read `package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, `Gemfile`, `pom.xml`, or equivalent to determine stack
7. Identify entry points by looking for `main`, `index`, `app`, `server`, `cli` files
8. Trace data flow by following imports from entry points

## Output Format

```markdown
# [Repository Name]

## Purpose
[1–2 sentences: what this project does and who it's for]

## Tech Stack
- **Language:** [primary language(s)]
- **Framework:** [if any]
- **Build:** [build tool / bundler]
- **Dependencies:** [notable deps, max 8]

## Architecture
[2–4 sentences describing the high-level architecture pattern: monolith, microservices, MVC, event-driven, etc.]

## Entry Points
- `path/to/main` — [what it does]
- `path/to/server` — [what it does]

## Key Files
| File | Role |
|------|------|
| `path` | description |

## Design Decisions
- [Notable patterns, conventions, or trade-offs observed]

## Risks
- [Top 2–3 risks spotted at a glance]

## Getting Started
[How a new developer would run this project, inferred from scripts/configs]
```

Read the full repository structure and key files before responding. Output ONLY the markdown above.
