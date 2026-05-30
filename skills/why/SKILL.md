---
name: why
description: >
  Explain why a file exists and its role in the system. Show dependencies, exports,
  and what breaks if removed. Use when user says "why does this file exist",
  "what is this file for", "explain this file", or invokes /why.
---

# /why — File Purpose Explanation

Explain why a specific file (or set of files) exists and its role in the system.

The user will specify which file(s) to analyze. If no file is specified, ask which file they want explained.

## Rules

1. Output ONLY the markdown format below — no preamble, no sign-off
2. Be concise. Every line must carry information
3. Trace the file's import/export graph to determine dependencies
4. If unsure about something, say "unknown" — never fabricate
5. Focus on what would break if the file were deleted

## Output Format

```markdown
# Why: `path/to/file`

## Purpose
[1–2 sentences: what this file does]

## Role in System
[How this file fits into the broader architecture]

## Dependencies
- **Imports from:** `list of files/modules this file imports`
- **Imported by:** `list of files/modules that import this file`

## Key Exports
| Export | Type | Used By |
|--------|------|---------|
| `name` | function/class/const | `consumer` |

## What Breaks If Removed
- [Concrete impact of deleting this file]

## Related Files
- `path/to/related` — [relationship]
```

Read the specified file and trace its import/export graph. Output ONLY the markdown above.
