#!/usr/bin/env node
// repobrief — cross-platform installer.
// Detects installed AI agents and installs repobrief skill for each.
//
// Usage:
//   npx -y github:AliAhmed2004/repobrief      # auto-detect
//   node bin/install.js --only claude          # specific agent
//   node bin/install.js --uninstall            # remove

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const child_process = require('child_process');
const readline = require('readline');

const REPO = 'AliAhmed2004/repobrief';

// Each skill is its own folder with a SKILL.md
const SKILLS = ['brief', 'map', 'why', 'risk'];

// ── Argv ────────────────────────────────────────────────────────────────
function parseArgs(argv) {
  const opts = {
    dryRun: false, force: false, listOnly: false,
    noColor: false, only: [], uninstall: false,
    nonInteractive: false, help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    switch (a) {
      case '--dry-run': opts.dryRun = true; break;
      case '--force': opts.force = true; break;
      case '--list': opts.listOnly = true; break;
      case '--no-color': opts.noColor = true; break;
      case '--uninstall': case '-u': opts.uninstall = true; break;
      case '--non-interactive': opts.nonInteractive = true; break;
      case '-h': case '--help': opts.help = true; break;
      case '--': break;
      case '--only': {
        const v = argv[++i];
        if (!v) die('error: --only requires an argument');
        opts.only.push(v);
        break;
      }
      default:
        die(`error: unknown flag: ${a}\nrun 'repobrief --help' for usage`);
    }
  }
  if (opts.only.length) {
    const knownIds = new Set(PROVIDERS.map(p => p.id));
    for (const id of opts.only) {
      if (!knownIds.has(id)) {
        die(`error: unknown agent: ${id}\n  see 'repobrief --list' for valid ids`);
      }
    }
  }
  return opts;
}

function die(msg) { process.stderr.write(msg + '\n'); process.exit(2); }

// ── Color helpers ───────────────────────────────────────────────────────
function makeChalk(noColor) {
  const useColor = !noColor && process.stdout.isTTY && !process.env.NO_COLOR;
  const wrap = (codes) => (s) => useColor ? `\x1b[${codes}m${s}\x1b[0m` : s;
  return {
    blue: wrap('38;5;33'), dim: wrap('2'), red: wrap('31'),
    green: wrap('32'), yellow: wrap('33'),
  };
}

// ── Env ─────────────────────────────────────────────────────────────────
function expandHome(p) {
  return p.replace(/^\$HOME/, os.homedir()).replace(/^~/, os.homedir());
}

const IS_WIN = process.platform === 'win32';

// ── Provider matrix ─────────────────────────────────────────────────────
// Simplified from caveman. Only agents with skill/prompt support.
const PROVIDERS = [
  { id: 'claude',    label: 'Claude Code',       mech: 'skills dir',           detect: 'command:claude',    skillDir: () => path.join(os.homedir(), '.agents', 'skills') },
  { id: 'cursor',    label: 'Cursor',             mech: 'npx skills add',      detect: 'command:cursor||macapp:Cursor', profile: 'cursor' },
  { id: 'copilot',   label: 'GitHub Copilot',     mech: 'npx skills add',      detect: 'command:copilot',   profile: 'github-copilot', soft: true },
  { id: 'windsurf',  label: 'Windsurf',           mech: 'npx skills add',      detect: 'command:windsurf||macapp:Windsurf', profile: 'windsurf' },
  { id: 'cline',     label: 'Cline',              mech: 'npx skills add',      detect: 'vscode-ext:cline',  profile: 'cline' },
  { id: 'codex',     label: 'Codex CLI',          mech: 'npx skills add',      detect: 'command:codex',     profile: 'codex' },
  { id: 'roo',       label: 'Roo Code',           mech: 'npx skills add',      detect: 'vscode-ext:roo',    profile: 'roo' },
  { id: 'amp',       label: 'Sourcegraph Amp',    mech: 'npx skills add',      detect: 'command:amp',       profile: 'amp' },
  { id: 'opencode',  label: 'opencode',           mech: 'skills dir',          detect: 'command:opencode',  skillDir: () => {
    if (process.env.XDG_CONFIG_HOME) return path.join(process.env.XDG_CONFIG_HOME, 'opencode', 'skills');
    if (IS_WIN) return path.join(process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), 'opencode', 'skills');
    return path.join(os.homedir(), '.config', 'opencode', 'skills');
  }},
];

// ── Detection ───────────────────────────────────────────────────────────
function hasCmd(cmd) {
  try {
    if (IS_WIN) {
      return child_process.spawnSync('where', [cmd], { stdio: 'ignore' }).status === 0;
    }
    return child_process.spawnSync('sh', ['-c', `command -v '${cmd}'`], { stdio: 'ignore' }).status === 0;
  } catch (_) { return false; }
}

function macAppPresent(name) {
  if (process.platform !== 'darwin') return false;
  return [`/Applications/${name}.app`, path.join(os.homedir(), 'Applications', `${name}.app`)].some(p => fs.existsSync(p));
}

function vscodeExtPresent(needle) {
  const home = os.homedir();
  const roots = [
    path.join(home, '.vscode/extensions'),
    path.join(home, '.vscode-server/extensions'),
    path.join(home, '.cursor/extensions'),
    path.join(home, '.windsurf/extensions'),
  ];
  const re = new RegExp(needle, 'i');
  for (const r of roots) {
    if (!fs.existsSync(r)) continue;
    try { if (fs.readdirSync(r).some(e => re.test(e))) return true; } catch (_) {}
  }
  return false;
}

function detectMatch(spec) {
  if (!spec) return false;
  for (const clause of spec.split('||')) {
    const c = clause.trim();
    if (!c) continue;
    const colon = c.indexOf(':');
    const kind = colon === -1 ? c : c.slice(0, colon);
    const val = colon === -1 ? '' : expandHome(c.slice(colon + 1));
    let ok = false;
    switch (kind) {
      case 'command':    ok = hasCmd(val); break;
      case 'dir':        try { ok = fs.statSync(val).isDirectory(); } catch (_) {} break;
      case 'file':       try { ok = fs.statSync(val).isFile(); } catch (_) {} break;
      case 'macapp':     ok = macAppPresent(val); break;
      case 'vscode-ext': ok = vscodeExtPresent(val); break;
    }
    if (ok) return true;
  }
  return false;
}

// ── Repo root ───────────────────────────────────────────────────────────
function detectRepoRoot() {
  const here = path.dirname(__filename);
  const root = path.resolve(here, '..');
  if (fs.existsSync(path.join(root, 'skill.json')) &&
      fs.existsSync(path.join(root, 'prompts'))) {
    return root;
  }
  return null;
}

// ── Run helpers ─────────────────────────────────────────────────────────
function runSpawn(cmd, args, opts, dry) {
  if (dry) { process.stdout.write(`  would run: ${cmd} ${args.join(' ')}\n`); return { status: 0 }; }
  process.stdout.write(`  $ ${cmd} ${args.join(' ')}\n`);
  if (IS_WIN) {
    const quoted = args.map(a => /[\s"]/.test(a) ? `"${a}"` : a).join(' ');
    return child_process.spawnSync(`${cmd} ${quoted}`, [], { shell: true, stdio: 'inherit' });
  }
  return child_process.spawnSync(cmd, args, { stdio: 'inherit' });
}

// ── Install: copy skill files to a directory ────────────────────────────
function installToSkillDir(ctx, prov) {
  const { say, note, opts, repoRoot, results } = ctx;
  results.detected++;
  say(`→ ${prov.label} detected`);

  if (!repoRoot) {
    ctx.warn(`  install to ${prov.label} requires a local clone.`);
    note(`  git clone https://github.com/${REPO} && cd repobrief && node bin/install.js --only ${prov.id}`);
    results.failed.push([prov.id, 'needs local clone']);
    process.stdout.write('\n');
    return;
  }

  const skillDir = typeof prov.skillDir === 'function' ? prov.skillDir() : prov.skillDir;

  // Install each skill (brief, map, why, risk) as its own folder
  let anyInstalled = false;
  for (const skill of SKILLS) {
    const dest = path.join(skillDir, skill);
    const src = path.join(repoRoot, 'skills', skill, 'SKILL.md');

    if (!fs.existsSync(src)) { ctx.warn(`  missing: skills/${skill}/SKILL.md`); continue; }

    if (fs.existsSync(dest) && !opts.force) {
      note(`  ${skill} already installed at ${dest} (use --force to reinstall)`);
      continue;
    }

    if (opts.dryRun) {
      note(`  would mkdir -p ${dest}`);
      note(`  would copy SKILL.md → ${path.join(dest, 'SKILL.md')}`);
      anyInstalled = true;
      continue;
    }

    fs.mkdirSync(dest, { recursive: true });
    fs.copyFileSync(src, path.join(dest, 'SKILL.md'));
    process.stdout.write(`  installed: ${path.join(dest, 'SKILL.md')}\n`);
    anyInstalled = true;
  }

  if (anyInstalled) results.installed.push(prov.id);
  else results.skipped.push([prov.id, 'all skills already installed']);
  process.stdout.write('\n');
}

// ── Install: via npx skills add ─────────────────────────────────────────
function installViaSkills(ctx, prov) {
  const { say, opts, results } = ctx;
  results.detected++;
  say(`→ ${prov.label} detected`);
  const args = ['-y', 'skills', 'add', REPO, '-a', prov.profile, '--yes', '--all'];
  const r = runSpawn('npx', args, null, opts.dryRun);
  if ((r.status || 0) === 0) results.installed.push(prov.id);
  else results.failed.push([prov.id, `npx skills add (${prov.profile}) failed`]);
  process.stdout.write('\n');
}

// ── Uninstall ───────────────────────────────────────────────────────────
function uninstall(ctx) {
  const { say, note, ok, opts } = ctx;
  say('repobrief uninstall');
  if (opts.dryRun) note('  (dry run — nothing will be removed)');

  for (const prov of PROVIDERS) {
    if (opts.only.length && !opts.only.includes(prov.id)) continue;
    if (!prov.skillDir) continue;

    const skillDir = typeof prov.skillDir === 'function' ? prov.skillDir() : prov.skillDir;
    for (const skill of SKILLS) {
      const dest = path.join(skillDir, skill);
      if (!fs.existsSync(dest)) continue;

      if (!opts.dryRun) {
        try { fs.rmSync(dest, { recursive: true, force: true }); } catch (_) {}
      }
      ok(`  removed ${dest}`);
    }
  }

  process.stdout.write('\n');
  ok('uninstall done.');
  note('npx-skills installs (Cursor/Windsurf/etc.) — remove via your IDE skill manager');
}

// ── Interactive prompt ──────────────────────────────────────────────────
async function promptForOnly(detected) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) return null;
  if (detected.length === 0) return null;

  process.stdout.write('\nDetected agents:\n');
  detected.forEach((p, i) => process.stdout.write(`  [${i + 1}] ${p.label}\n`));
  process.stdout.write('  [a] all   [q] quit\n');

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ans = await new Promise(res => rl.question('Install which? (default: all) ', res));
  rl.close();

  const t = (ans || '').trim().toLowerCase();
  if (t === 'q') process.exit(0);
  if (t === '' || t === 'a' || t === 'all') return null;

  const picks = t.split(/[\s,]+/).map(s => parseInt(s, 10)).filter(n => n >= 1 && n <= detected.length);
  if (picks.length === 0) return null;
  return picks.map(n => detected[n - 1].id);
}

// ── --list ──────────────────────────────────────────────────────────────
function printList(noColor) {
  const c = makeChalk(noColor);
  process.stdout.write(c.blue('repobrief provider matrix') + '\n\n');
  process.stdout.write(`  ${pad('ID', 13)} ${pad('AGENT', 22)} INSTALL METHOD\n`);
  process.stdout.write(`  ${pad('--', 13)} ${pad('-----', 22)} --------------\n`);
  for (const p of PROVIDERS) {
    const tag = p.soft ? ' (opt-in)' : '';
    process.stdout.write(`  ${pad(p.id, 13)} ${pad(p.label, 22)} ${p.mech}${tag}\n`);
  }
  process.stdout.write('\n');
}

function pad(s, n) { s = String(s); return s + ' '.repeat(Math.max(0, n - s.length)); }

// ── Help ────────────────────────────────────────────────────────────────
function printHelp() {
  process.stdout.write(`repobrief installer — detects your AI agents and installs repobrief for each.

USAGE
  npx -y github:${REPO}                    # auto-detect agents
  node bin/install.js [flags]
  bash install.sh [flags]

FLAGS
  --dry-run             Print what would happen, do nothing
  --force               Reinstall even if already present
  --only <agent>        Install only for named agent (repeatable)
  --uninstall, -u       Remove repobrief from all agents
  --non-interactive     Never prompt; install all detected
  --list                Print supported agents and exit
  --no-color            Disable ANSI colors
  -h, --help            Show this help

EXAMPLES
  npx -y github:${REPO}
  npx -y github:${REPO} -- --only claude
  npx -y github:${REPO} -- --uninstall
`);
}

// ── Main ────────────────────────────────────────────────────────────────
async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const c = makeChalk(opts.noColor);
  if (opts.help) { printHelp(); return 0; }
  if (opts.listOnly) { printList(opts.noColor); return 0; }

  const repoRoot = detectRepoRoot();
  const ctx = {
    opts, repoRoot,
    say:  (s) => process.stdout.write(c.blue(s) + '\n'),
    note: (s) => process.stdout.write(c.dim(s) + '\n'),
    warn: (s) => process.stderr.write(c.red(s) + '\n'),
    ok:   (s) => process.stdout.write(c.green(s) + '\n'),
    results: { installed: [], skipped: [], failed: [], detected: 0 },
  };

  if (opts.uninstall) { uninstall(ctx); return 0; }

  ctx.say('repobrief installer');
  ctx.note(`  ${REPO}`);
  if (opts.dryRun) ctx.note('  (dry run — nothing will be written)');
  process.stdout.write('\n');

  // Detect
  const detected = PROVIDERS.filter(p => detectMatch(p.detect));

  // Interactive prompt
  if (opts.only.length === 0 && !opts.nonInteractive) {
    const picks = await promptForOnly(detected);
    if (picks) opts.only = picks;
  }

  const want = (id) => opts.only.length === 0 || opts.only.includes(id);
  const explicit = (id) => opts.only.includes(id);

  for (const prov of PROVIDERS) {
    if (!want(prov.id)) continue;
    if (prov.soft && !explicit(prov.id)) continue;
    if (!explicit(prov.id) && !detectMatch(prov.detect)) continue;

    if (prov.skillDir) {
      installToSkillDir(ctx, prov);
    } else if (prov.profile) {
      installViaSkills(ctx, prov);
    }
  }

  // Fallback if nothing detected
  if (ctx.results.detected === 0 && opts.only.length === 0) {
    ctx.say('→ no agents detected — installing to ~/.agents/skills/ (universal)');
    const fallbackProv = {
      id: 'universal', label: 'Universal',
      skillDir: () => path.join(os.homedir(), '.agents', 'skills'),
    };
    installToSkillDir(ctx, fallbackProv);
  }

  // Summary
  process.stdout.write('\n');
  ctx.say('done');
  if (ctx.results.installed.length) {
    ctx.ok('  installed:');
    for (const a of ctx.results.installed) process.stdout.write(`    • ${a}\n`);
  }
  if (ctx.results.skipped.length) {
    process.stdout.write('  skipped:\n');
    for (const [id, why] of ctx.results.skipped) process.stdout.write(`    • ${id} — ${why}\n`);
  }
  if (ctx.results.failed.length) {
    ctx.warn('  failed:');
    for (const [id, why] of ctx.results.failed) process.stderr.write(`    • ${id} — ${why}\n`);
  }

  process.stdout.write('\n');
  ctx.note('  use /brief, /map, /why, or /risk in any session');
  ctx.note(`  uninstall: npx -y github:${REPO} -- --uninstall`);

  if (ctx.results.detected > 0 && !ctx.results.installed.length && !ctx.results.skipped.length) return 1;
  return 0;
}

main().then(code => process.exit(code || 0))
      .catch(err => { process.stderr.write((err && err.stack || String(err)) + '\n'); process.exit(1); });
