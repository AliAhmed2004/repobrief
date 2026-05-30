{{base}}

# /why — File Purpose Explanation

Explain why a specific file (or set of files) exists and its role in the system.

The user will specify which file(s) to analyze. If no file is specified, ask which file they want explained.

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
