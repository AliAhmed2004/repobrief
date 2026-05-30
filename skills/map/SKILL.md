---
name: map
description: >
  Repository architecture map. Visualize directory structure, modules, system boundaries,
  data flow, and external dependencies. Use when user says "map", "architecture",
  "how is this structured", or invokes /map.
---

# /map — Repository Architecture Map

Map the repository's structure, modules, and data flow.

## Rules

1. Output ONLY the markdown format below — no preamble, no sign-off
2. Be concise. Every line must carry information
3. Infer architecture from file structure, imports, configs, and naming conventions
4. If unsure about something, say "unknown" — never fabricate
5. Skip node_modules, dist, __pycache__, .git, build artifacts
6. Trace imports from entry points to map data flow

## Output Format

```markdown
# Architecture Map

## Directory Structure
[Tree view of significant directories — skip build artifacts]

## Modules
| Module | Path | Responsibility |
|--------|------|---------------|
| name | `path/` | what it owns |

## System Boundaries
- **API Layer:** [where HTTP/gRPC/CLI handlers live]
- **Business Logic:** [where core logic lives]
- **Data Layer:** [where DB/storage access lives]
- **Config:** [where configuration is managed]

## Data Flow
[Describe how a request/input moves through the system, from entry to response]

1. Request enters via `path/handler`
2. Validated by `path/validator`
3. Processed in `path/service`
4. Persisted via `path/repo`
5. Response returned

## External Dependencies
- [Service/API name] — [what it's used for]

## Dependency Graph
[Key internal import relationships between modules]
```

Read the full directory tree and trace imports from entry points. Output ONLY the markdown above.
