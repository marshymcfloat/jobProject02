# Optimized Universal i18n Prompt (with Sub-Agents)

## Speed Comparison

| Approach | 10-page site | How |
|---|---|---|
| Original prompt | ~30 min | File-by-file, JSON edited 10x each |
| Batched (v1) | ~12-15 min | 3 phases, JSON written once |
| **Sub-agents (v2)** | **~5-8 min** | **Parallel agents update files simultaneously** |

---

## Universal Prompt Template (copy-paste ready)

```
Add Norwegian/English translation to this site using i18next + react-i18next.

## Phase 1: Setup (do this yourself, no sub-agents)
1. `npm i i18next react-i18next`
2. Create src/i18n/index.ts:
   - import both locale JSONs, init i18next
   - fallbackLng: "no", store choice in localStorage("lang")
   - set document.documentElement.lang on change
3. Import "./i18n" in main.tsx (before App render)

## Phase 2: Read all files (parallel reads)
Read EVERY component and page file in src/components/ and src/pages/ in parallel.
Also check any .ts files in src/ (e.g. hooks, lib, utils, data files) for hardcoded Norwegian strings — sometimes translatable text like service descriptions or card data lives in .ts files rather than .tsx.
Identify all hardcoded Norwegian strings in each file.

## Phase 3: Create both JSON files (do this yourself, no sub-agents)
Create the COMPLETE src/i18n/locales/no.json and en.json in a single Write each.
Use flat dot-notation keys grouped by component:
- Header → "nav.*"
- Footer → "footer.*"
- Each page → "pageName.*" (e.g. "index.*", "about.*", "services.*")

Norwegian values = the existing hardcoded text.
English values = professional English translations.
Skip: phone numbers, emails, addresses, org numbers, brand names, URLs.

## Phase 4: Update components using sub-agents (THIS IS THE KEY SPEED BOOST)
Launch parallel sub-agents using the Task tool. Each agent updates a batch of files.
Launch them ALL in a SINGLE message so they run simultaneously.

**Sub-agent 1 — Header + Footer + LanguageToggle:**
- Update Header.tsx: add useTranslation(), replace strings with t("nav.*") keys
- Update Footer.tsx: add useTranslation(), replace strings with t("footer.*") keys
- Create LanguageToggle component in the Header topbar AND mobile sidebar:
  - Layout: [norway-flag.png] NO / EN [uk-flag.png] (images from public/)
  - Highlight active language with lighter accent text color
  - Must appear in both desktop topbar and mobile sidebar

**Sub-agent 2 — Pages batch A (first half of pages):**
- For each assigned page: add useTranslation(), replace all hardcoded
  Norwegian strings with t("pageName.*") keys matching the JSON files

**Sub-agent 3 — Pages batch B (second half of pages):**
- Same as above for remaining pages

IMPORTANT for sub-agents:
- Each sub-agent must READ the file first, then WRITE the complete updated file
- Do NOT edit the JSON files — they are already complete from Phase 3
- Use the keys exactly as they appear in no.json/en.json

## Phase 5: Verify
Run `npm run build` — fix any errors.
```

---

## How the Sub-Agents Work

```
Timeline:

MAIN THREAD ──────────────────────────────────────────────►
  │ Phase 1: setup    │ Phase 2: read all  │ Phase 3: JSONs │
  │ (i18n config)     │ (parallel reads)   │ (2 writes)     │
  │                   │                    │                 │
  │ Phase 4: Launch 3 sub-agents simultaneously:            │
  │  ┌─── Agent 1: Header + Footer + Toggle ───┐           │
  │  ├─── Agent 2: Pages A (first half) ────────┤           │
  │  └─── Agent 3: Pages B (second half) ───────┘           │
  │                                                         │
  │ Phase 5: npm run build                                  │
```

Key rules that make this safe:
- JSON files are written BEFORE agents launch (no conflicts)
- Each agent touches DIFFERENT files (no write collisions)
- Agents only READ the JSONs for reference, never write to them

---

## Why 3 Sub-Agents (Not 10)

You might think "1 agent per page = fastest" but:
- Claude Code allows launching multiple Task agents in ONE message
- Each agent has startup overhead (reading context, understanding task)
- 3 agents with 3-4 files each is the sweet spot
- More agents = more overhead, diminishing returns
- 3 agents cut the slowest phase (component updates) by ~3x
