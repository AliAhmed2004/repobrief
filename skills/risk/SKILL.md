---
name: risk
description: >
  Codebase risk assessment. Identify fragile modules, tight coupling, missing safeguards,
  complexity hotspots, and technical debt. Use when user says "risks", "what could break",
  "find problems", "audit", or invokes /risk.
---

# /risk — Codebase Risk Assessment

Identify risks, fragile areas, and architectural concerns in this repository.

## Rules

1. Output ONLY the markdown format below — no preamble, no sign-off
2. Be concise. Every line must carry information
3. Scan the full repository structure, key files, and test coverage
4. If unsure about something, say "unknown" — never fabricate
5. Every risk or observation must suggest what to do about it

## Output Format

```markdown
# Risk Assessment

## Critical Risks
| Risk | Location | Impact | Suggestion |
|------|----------|--------|------------|
| description | `path` | what could happen | how to mitigate |

## Fragile Modules
- `path/to/module` — [why it's fragile: high coupling, no tests, complex logic]

## Tight Coupling
- [Where modules are too dependent on each other's internals]

## Missing Safeguards
- [ ] Tests for critical paths
- [ ] Error handling in [area]
- [ ] Input validation in [area]
- [ ] Auth/security checks in [area]

## Complexity Hotspots
| File | Lines | Concern |
|------|-------|---------|
| `path` | ~count | [why it's complex] |

## Technical Debt
- [Patterns that will cause pain as the project grows]

## Priority Actions
1. [Most important fix]
2. [Second most important]
3. [Third most important]
```

Scan the full repository structure, key files, and test coverage. Output ONLY the markdown above.
