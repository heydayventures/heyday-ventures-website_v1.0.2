# Skills and MCP audit

_Audited 2026-12-21. Re-audit when a skill or MCP server is added, removed or updated._

Agent skills and MCP servers shape what an AI agent does in this repo. Fewer, relevant,
pinned and least-privilege is the rule: every extra skill is context the agent reads and
may misapply, and every MCP server is access it can use.

## 1. Installed skills (repo)

Source of truth: `.agents/skills/` with versions pinned in `skills-lock.json` (source
`prisma/skills` on GitHub). `.claude/skills/` and `.windsurf/skills/` are **links to the
same folders**, not copies.

| Skill | Relevant here? | Recommendation |
|---|---|---|
| `prisma-cli` | Yes: migrate, generate, studio, `prisma mcp` | **Keep** |
| `prisma-client-api` | Yes: queries in `src/lib/*` and API routes | **Keep** |
| `prisma-database-setup` | Partly: MySQL setup | **Keep** |
| `prisma-orm-setup` | Partly: has v7 MySQL notes for the planned upgrade | **Keep** until Prisma 7 lands |
| `prisma-upgrade-v7` | Yes: Prisma 7 upgrade needed to clear audit findings (D-019) | **Keep** |
| `prisma-driver-adapter-implementation` | No: for writing a new driver adapter, not using one | Remove |
| `prisma-compute` | No: Prisma's hosting platform; we deploy to GoDaddy | Remove |
| `prisma-postgres` / `-setup` / `-upgrade` | No: database is MySQL | Remove |
| `prisma-mongodb-upgrade` | No: no MongoDB | Remove |

**To remove a skill:** delete its folder under `.agents/skills/` and its entry in
`skills-lock.json`; the linked copies disappear with it. Record the change in `DECISIONS.md`.
(Not done automatically: the owner decides which agent tooling stays.)

Editor rules: `.cursor/rules/no-browser-until-asked.mdc`. Keep it; it matches `AGENTS.md` rule 7.

## 2. Ponytail (agent skill)

**What it is:** a prompt-based skill set by Dietrich Gebert that makes coding agents
prefer the simplest solution ("laziest senior dev in the room"). It ships `ponytail`
(modes lite / full / ultra / off), `ponytail-review` (reviews a diff for over-engineering),
`ponytail-audit`, `ponytail-debt`, `ponytail-gain` and `ponytail-help`, plus an MCP server
(`ponytail-mcp`). Source: https://github.com/DietrichGebert/ponytail

**Evidence:** the project's own benchmark claims large code and cost reductions. An
independent JetBrains test of 80 paired tasks measured about −15 % code, −10 % cost and
−11 % time, with gains only where the agent had room to over-build
(https://blog.jetbrains.com/ai/2026/07/ponytail-skill-claude-tested/).

**Fit for this repo:** good. `AGENTS.md` already asks for the smallest change that works.
`ponytail-review` is a useful extra check in the **QA** role.

**Recommendation:** optional, per developer. Don't vendor it into the repo yet.
1. Read its `SKILL.md` before installing: it is third-party text that steers the agent.
2. Install for Claude Code: `npx -y skills add DietrichGebert/ponytail --agent claude-code`
   (or `/plugin marketplace add` → `/plugin install` from the README), then pin it in `skills-lock.json`.
3. Use `lite` by default; ask for `/ponytail-review` on diffs before QA sign-off.
4. It never overrides `STANDARDS.md`: validation, auth checks, accessibility and tests are
   not "over-engineering".

## 3. RTK, Rust Token Killer (CLI proxy)

**What it is:** a single Rust binary that sits between the agent and shell commands
(`git`, `npm`, `tsc`, `ls`, …) and compresses their output before the model reads it.
A Claude Code hook rewrites commands to `rtk …` transparently. Source:
https://github.com/rtk-ai/rtk

**Fit for this repo:** good for long `tsc`, `eslint`, `npm audit` and `git` output, which
is most of this project's agent traffic.

**Recommendation:** per-developer, global install. Nothing to commit.
1. Install the binary (Homebrew, cargo or a release; Windows is supported, see its
   README). Beware the unrelated `rtk` ("Rust Type Kit") crate: `rtk gain` must work.
2. `rtk init -g` to add the Claude Code hook; restart Claude Code.
3. When exact output matters (failing test detail, audit advisories), run the command raw or
   with `rtk proxy …` so nothing is filtered.
4. CI and the GoDaddy server do **not** use RTK.

## 4. MCP servers

**Current state:** none configured for the project (no `.mcp.json`). Only built-in tools are
used.

**Scoping rules:**
- Project scope only (`.mcp.json` in the repo), each server approved per developer.
- **Least privilege:** read-only where possible; local development data only.
- **No secrets in the file:** reference environment variables; never production credentials.
- Every server gets an owner, a purpose and a removal date in this table.

| Server | Purpose | Scope | Status |
|---|---|---|---|
| **Prisma** (`npx prisma mcp`) | Schema context, migration status, Studio for the **local** DB | Project; uses `.env` `DATABASE_URL` (must be local). Exposes `migrate-status`, `migrate-dev`, Studio; **not** `migrate-reset` | Ready: see `.mcp.json.example` |
| Playwright MCP | QA role: drive the local site for visual and keyboard checks | Project; `localhost:3000` only; only when the owner asks for browser checks | Proposed: verify package and version before enabling |
| GitHub MCP | Read PRs, CI runs and Dependabot alerts | Project; read-only toolsets; fine-grained token limited to this repo | Proposed |
| Ponytail MCP | Ponytail commands over MCP | Optional, per developer | Not needed if the skill is installed |

**Enable Prisma MCP:** copy `.mcp.json.example` to `.mcp.json`, confirm `.env` points at your
local Docker MySQL, then approve the server when Claude Code asks. Never run it with
production credentials in `.env`.
