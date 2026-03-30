# Optimized QA Checklist Prompt (with Sub-Agents + Playwright)

## Speed Comparison

| Approach | Typical site | How |
|---|---|---|
| Manual checklist | ~40-60 min | Check each item one-by-one, fix as you go |
| Code-only prompt | ~20-25 min | One long prompt, sequential fixes, guessing at visuals |
| **Playwright + Sub-agents** | **~12-18 min** | **Playwright screenshots → parallel agents fix with visual evidence** |

---

## One-Time Setup (per developer)

Playwright MCP gives Claude Code browser tools (navigate, screenshot, evaluate JS). Each dev needs to install it once:

**In Claude Code, run:**
```
/install-plugin playwright
```

That's it. This adds the Playwright MCP server (`npx @playwright/mcp@latest`) to your Claude Code instance. It persists across sessions — you only do this once.

**Verify it's working:** After installing, ask Claude Code "take a screenshot of google.com" — if it opens a browser and returns a screenshot, you're set.

---

## Universal Prompt Template (copy-paste ready)

```
Run a full QA pass on this website before client delivery. Fix every issue you find.
The dev server is running at http://localhost:5173

## Phase 1: Read all files (parallel reads, no sub-agents)
Read EVERY component and page file in src/ in parallel.
Identify:
- Framework and router (React Router, Next.js, etc.)
- Header and Footer components
- All page/route components and their URLs
- Image usage (img tags, iframes, embeds)
- Translation setup (i18next, language toggles) if any
- Any existing vercel.json, favicon, manifest files
- Contact form: check if form submission calls a real API or mocks with setTimeout (flag in report if mock)
- SEO: check if pages have per-route `<title>` tags, meta descriptions, and whether they're translated
- Open Graph: check if og:title/og:description update per page or are static in index.html

## Phase 2: Visual audit with Playwright (no sub-agents — main thread only)
Using browser tools, visually audit every page of the site.

For EACH page:

Desktop (default viewport):
1. Navigate to the page
2. Take a screenshot
3. Scroll down (press PageDown 3-4 times), screenshot at each scroll position
4. Note: layout gaps, misalignment, overlay darkness, animation jank, content issues

Mobile (resize viewport to 375x812):
5. Navigate to the same page at mobile width
6. Take a screenshot
7. Scroll down, screenshot at each position
8. Note: horizontal overflow, text clipping, topbar still visible, broken layouts

Header checks:
9. Scroll to the very top — screenshot the header as it transitions to transparent
10. Check for border flicker during the transition
11. Hover over dropdown menus — do they stay open long enough to click items?

Navigation & scroll-to-top checks:
12. Click every link across the site (header nav, footer nav, CTA buttons, service cards, in-page links) — confirm the page scrolls to the top on each route change
13. Footer links specifically: click every footer link and verify it navigates to the correct route AND scrolls to the top — footer links sometimes fail silently (wrong href, missing route, or scroll not resetting) even when header nav works fine
14. Mobile nav: open the hamburger menu, tap each link — confirm the sheet closes and the page scrolls to the top after tapping
15. Verify a global ScrollToTop component (or equivalent) exists inside the router, listening to pathname changes and calling window.scrollTo(0, 0) — this is what drives all of the above; if it's missing, none of the navigation sources will reset scroll correctly

Before navigating to the first page, inject console error capture via browser_evaluate:
- `window.__consoleErrors = []; const origError = console.error; console.error = (...args) => { window.__consoleErrors.push(args.map(String).join(' ')); origError.apply(console, args); };`

Run these JS evaluations via browser_evaluate:
- `document.documentElement.scrollWidth > document.documentElement.clientWidth` → horizontal overflow?
- Check hero overlay opacity: query the overlay element's computed background/opacity
- `document.querySelectorAll('img:not([loading])').length` → images missing lazy loading
- `document.querySelectorAll('iframe:not([loading])').length` → iframes missing lazy loading

After completing all page screenshots, check for runtime errors:
- `window.__consoleErrors.length` → any JS errors caught?
- `window.__consoleErrors.slice(0, 5)` → show first 5 errors for debugging

Also run these accessibility/SEO quick-checks:
- `document.querySelector('[href="#main"], .skip-to-content')` → skip-to-content link present?
- `document.querySelectorAll('img[alt=""]').length` → images with empty alt text?

Compile ALL visual findings into a summary. Pass this to the sub-agents in Phase 3.

## Phase 3: Fix issues using sub-agents (THIS IS THE KEY SPEED BOOST)
Launch parallel sub-agents using the Task tool. Each agent handles a different category.
Launch them ALL in a SINGLE message so they run simultaneously.
Pass the visual findings summary from Phase 2 to each relevant sub-agent.

**Sub-agent 1 — Responsive & Content:**

Give this agent: mobile screenshot findings, overflow detection results, translation state.

1. Mobile Responsiveness:
   - Fix all horizontal overflow / white gutter issues found in the visual audit
   - Fix text wrapping breaks on smaller screens
   - If the site has Norwegian/English translation: verify both languages render correctly on mobile
   - Fix any overlapping or clipping issues spotted in screenshots

2. Page Navigation Scroll:
   - Verify that a global ScrollToTop component (or equivalent) exists inside the router, listening to pathname changes and calling window.scrollTo(0, 0) on every route change
   - This one component covers ALL navigation sources — header, footer, CTA buttons, service cards — no individual onClick handlers needed
   - Confirm footer links navigate correctly AND scroll to top (footer links are a common failure point — wrong href, route not defined, or scroll not resetting — even when header nav works fine)
   - Confirm mobile nav: sheet closes after tapping a link and scroll resets
   - If scroll-to-top is missing, add it at the router level, not per-link
   - Prompt to use if broken: "When navigating between pages, the page does not scroll to the top. It should automatically scroll to the top of the page on every route change."

3. Translation Coverage (Norwegian projects only — skip if English-only):
   - Scan for any hardcoded Norwegian text that isn't using the translation system
   - Check: footer text, header dropdown items, buttons, form fields, validation messages, metadata, alt text
   - Verify all sections have translations in both Norwegian and English
   - If services have incorrect/AI-generated Norwegian names, flag them
   - Prompt to use: "Scan the entire website for any missing translations, hardcoded text, untranslated labels, buttons, form fields, validation messages, footer text, header dropdown items, metadata, and alt text. Everything must be translatable in both Norwegian and English."

4. Content Consistency (Philippine projects):
   - Verify all text is in English (no Lorem Ipsum or placeholder text remaining)
   - Ensure no AI-generated content that doesn't match the client's actual business
   - All content matches what was provided through the CRM

5. Accessibility & Error Handling:
   - Add a skip-to-content link as the first focusable element in the page
     (visually hidden, visible on :focus, links to main content area)
   - Fix all images with empty alt="" — add descriptive, translated alt text
   - Add focus trapping to the mobile menu so Tab cycles within the menu when open
   - Wrap the app in a React ErrorBoundary that catches render errors and shows a branded error fallback
   - If @tanstack/react-query is unused (no queries in the app), remove QueryClientProvider from App.tsx
   - Prompt to use: "Add a skip-to-content link as the first child of the page (visually hidden, visible on :focus). Fix all img elements with alt='' to use descriptive, translated alt text. Add a React ErrorBoundary in App.tsx that shows a branded error fallback. If no react-query queries exist, remove QueryClientProvider from App.tsx. Add focus trapping to the mobile menu."

6. Custom-Styled Form Selects (replace default/Radix dropdowns):
   - If any form has a `<select>` element or a Radix/shadcn `<Select>` component that uses default browser styling or unstyled Radix primitives, replace it with a custom-built dropdown.
   - **Do NOT use Radix UI, shadcn Select, or native `<select>`** — build it with plain React state (`useState` for open/close, `useRef` + click-outside listener for dismissal).
   - **Styling must match the form's existing input fields** — same border, background, padding, font size, focus ring, and icon placement. It should look like a sibling of the text inputs, not a foreign element.
   - Structure: a trigger button (with a left icon matching the field's context and a chevron-down on the right that rotates on open), and an absolutely-positioned dropdown panel below.
   - **Dropdown items must have a staggered reveal animation** — each option slides in from left to right with a small stagger delay (e.g. 40ms per item). Use whatever animation library the project already uses (Framer Motion, GSAP, CSS transitions). The panel itself should fade + slide in from top.
   - **Active/selected state**: the currently selected option should have a distinct background and text color (e.g. light brand tint + brand text color).
   - **Hover state**: options should highlight on hover with a subtle background change.
   - All labels, placeholders, and option text must use the translation system if one exists.
   - Prompt to use: "Replace all default-styled or Radix/shadcn select dropdowns in forms with a custom-built dropdown. Use plain React state for open/close and a click-outside ref for dismissal — no Radix. Match the styling of the existing form inputs (same border, bg, padding, focus ring, icon placement). Add a staggered left-to-right reveal animation on the dropdown options using the project's animation library. Selected option should have a distinct active style. All text must be translated."

7. Per-Page SEO (Tab Titles & Meta):
   - Every page/route must have its own `<title>` that updates on navigation
   - Format: "Page Name — Brand Name" (e.g. "Om oss — Atris AS" / "About us — Atris AS")
   - Every page must also set a relevant `<meta name="description">` tag
   - Both title and description must be **translated** (use the i18n system)
   - Implementation approach:
     a. Create a reusable hook or component (e.g. `usePageSEO` or `<PageSEO>`) that sets `document.title` and updates the meta description tag on mount/language change
     b. Call it in every page component with the page-specific translation keys
     c. Add translation keys for every page: `seo.pageTitle` and `seo.pageDesc` in both language files
   - Pages to cover: Index (home), Om oss, Tjenester, Faglig informasjon, Aktuelle satser, Internasjonal tilknytning, Ledig stilling, Accounting, Company Secretary, English, Kontakt, NotFound (404)
   - The `<html lang>` attribute should also update when the language changes (check if i18n setup already handles this)
   - Open Graph tags (`og:title`, `og:description`) should ideally also update per-page, but this is lower priority for SPAs since crawlers often use SSR/prerendering
   - Prompt to use: "Every page should have its own translated tab title and meta description. Create a usePageSEO hook that sets document.title and updates the meta description tag. Format: 'Page Name — Atris AS'. Add translation keys for title and description for every page in both no.json and en.json. Call the hook in every page component."

IMPORTANT for this sub-agent:
- READ each file before modifying
- Focus on src/components/ and src/pages/ (or src/app/ for Next.js)
- Use the visual findings to prioritize: fix what's VISIBLY broken first

**Sub-agent 2 — Visual, Layout & Header:**

Give this agent: desktop screenshots, header transition screenshots, overlay opacity values, dropdown behavior.

1. Layout Uniformity:
   - Fix any gaps, misalignment, or inconsistent spacing found in screenshots
   - Bento grids and layout components must be uniform — no lapses, no gaps

2. Animations:
   - Fix jarring effects where content appears before the animation plays
   - **DO NOT touch GSAP, Lenis Scroll, or Locomotive Scroll** — if the project uses any of these libraries for scroll animations or smooth scrolling, leave their configuration, triggers, timelines, and scroll behavior completely untouched. These are intentionally tuned and easily broken by well-meaning "fixes."
   - **Lenis overlay rule** (apply when the project uses Lenis smooth scroll): Always add `data-lenis-prevent` to any fixed overlay container (modals, drawers, lightboxes, sheets). Pair it with `useLockScroll()` from `src/hooks/use-lock-scroll.ts` which calls `lenis.stop()` + `body overflow hidden`. Lenis checks `data-lenis-prevent` before its stopped state, so native scroll works inside overlays while the page stays locked.
   - Prompt to use if broken: "The global animations are causing a jarring effect where you see the content appear first, then the animation plays."

3. Hero & Banner Image Filters:
   - If visual audit found overlays too dark, adjust to ~50% opacity
   - Dark enough for text readability, light enough to see image details
   - Prompt to use: "The dark overlay on the hero and banner images is too dark. Adjust the filter to around 50% opacity so the images are still clearly visible while maintaining text readability."

4. Header Transparency Transition:
   - If visual audit detected border flicker, fix the transition
   - Prompt to use: "When scrolling to the top of the page, before the header becomes fully transparent, I can see a frame of the header bottom borderline. This should transition smoothly without any visible border artifacts."

5. Mobile Topbar:
   - If there's a topbar visible in mobile screenshots, hide it on mobile
   - Move that info into the bottom of the hamburger menu instead
   - Prompt to use: "Hide the top nav bar on mobile, move this info into the bottom of the extended hamburger menu instead"

6. Header Dropdown Behavior:
   - If visual audit found dropdowns closing prematurely, fix hover behavior
   - Dropdown should open on hover (onMouseEnter/onMouseLeave), not click — use a controlled open state with a ~150ms delay on mouse leave to prevent flicker when moving between the trigger and the content
   - Dropdown must have modal={false} (Radix/shadcn default can be modal={true}) so it does NOT add overflow: hidden + padding-right to the body — this causes a visible layout shift/gutter next to the scrollbar when the dropdown opens
   - Prompt to use: "The 'services' drop down in the nav bar does not work properly. It closes before I can move my mouse over to it and click on the items in the drop down."

7. 404 Page Brand Consistency:
   - The NotFound page typically uses generic styling that doesn't match the site's aesthetic
   - Restyle it: dark background (bg-background), accent color text for heading, display font
   - Include Header and Footer components for consistent navigation
   - Keep existing translation keys intact
   - Prompt to use: "The 404 page uses plain styling that doesn't match the brand. Restyle it with the site's dark theme, accent-colored gradient heading, display font, and include Header and Footer components so users can navigate back. Keep all translations intact."

8. Text Readability & Accessibility (apply universally — no visual audit needed):
   - **Font family**: Replace all monospace fonts on UI text (nav items, labels, badges, buttons, form fields) with the project's sans-serif body font. Monospace is only acceptable for code snippets or license/reference numbers.
   - **Font size**: No text smaller than `text-sm` (14px). Replace all `text-xs` and any custom size below 14px (`text-[8px]` through `text-[13px]`, `text-[0.8125rem]`, etc.) with `text-sm` minimum. Subtitles and descriptions should be `text-base` (16px) or larger.
   - **Font weight**: All text below 16px must have `font-medium` or `font-semibold`. No thin/light/normal weight text below 16px. Buttons use `font-bold`.
   - **Letter spacing**: Remove all wide letter-spacing above `tracking-wide`. Replace any `tracking-[0.12em]`+ values and `tracking-widest` with `tracking-normal` or `tracking-wide` maximum.
   - **Uppercase**: Only `h1` and `h2` headings may use `uppercase`. Remove it from all h3s, badges, labels, kickers, nav items, buttons, stat labels, form labels, and footer text.
   - **Color contrast on dark backgrounds**: Never use the project's brand/accent color for text on dark or image backgrounds — it lacks contrast. Replace with near-white (`text-white/90` or equivalent). Keep brand-colored text only on light backgrounds where it has sufficient contrast.
   - **Opacity minimums on dark backgrounds**: No text below 70% opacity on dark backgrounds. Replace all `text-white/30` through `text-white/60` (and equivalents) with `text-white/80` minimum. On light backgrounds, ensure `--muted-foreground` has a lightness value of 35% or lower (not 45%+).
   - **Buttons & links on dark/image backgrounds**: Never use text-only links (colored text with no background) on dark or image backgrounds — they disappear. Use frosted glass style: `bg-white/20 backdrop-blur-sm text-white border border-white/30 rounded-lg px-6 py-3 font-bold text-sm`. This applies to CTAs, "Learn More" links, ghost buttons, and any interactive text overlaid on images or dark sections.
   - **Buttons on light backgrounds**: Use the project's body font with `font-bold text-sm`. No uppercase, no wide tracking. Use solid background colors for primary actions.
   - **Redundant kicker/badge labels**: If a kicker or badge label directly above a heading repeats the same text as that heading (or is a near-duplicate), remove the kicker text and keep only the index number and dot separator. The heading already communicates the section name — the kicker should provide context, not echo it. If the kicker has a unique value (e.g. a category name different from the heading), keep it.
   - **Scope**: Apply to every page, component, layout, navbar, footer, banner, overlay card, and form. Leave third-party UI library primitives (e.g. shadcn/ui internals) untouched.
   - Prompt to use: "Fix all text readability across the entire site for accessibility and older users. No text below text-sm (14px). All small text must be font-medium or heavier. Buttons use font-bold. Remove all wide tracking above tracking-wide. Only h1/h2 may use uppercase. On dark backgrounds: no text below 70% opacity, no brand-colored text (use near-white), ghost buttons must use frosted glass style. On light backgrounds: muted-foreground lightness must be 35% or lower. Remove redundant kicker labels that duplicate their heading."

IMPORTANT for this sub-agent:
- READ each file before modifying
- Focus on header, hero, layout, animation-related components, and text readability
- Use the screenshot findings — don't guess, fix what was actually seen

**Sub-agent 3 — Assets & Polish:**

Give this agent: lazy loading counts from browser_evaluate, favicon status, Lovable branding presence.

1. Performance & Lazy Loading:
   - The visual audit counted images/iframes without loading="lazy" — fix all of them
   - Add loading="lazy" to ALL images below the fold (keep hero/above-fold as eager)
   - Add loading="lazy" to ALL iframe embeds (Google Maps, YouTube, etc.)
   - Do NOT lazy load the logo, hero image, or any above-the-fold content

2. Custom Scrollbar:
   - Add a custom thin scrollbar (around 6px width)
   - Transparent track, thumb color based on the website's accent color
   - Apply globally via CSS
   - Prompt to use: "Add a custom thin scrollbar to the website. The scrollbar should be thin (around 6px width), with a transparent track and a thumb color based on the website's accent color. Apply it globally via CSS."

3. Favicon:
   - Replace the default Lovable favicon with the client's custom favicon
   - Check index.html, /public folder, and any manifest files

4. Lovable Branding Removal (LAUNCH BLOCKER):
   - Scan ALL files for any reference to "Lovable" (case-insensitive)
   - Check: index.html, manifest.json, site.webmanifest, package.json, meta tags, favicons, footer components, code comments
   - Remove or replace every occurrence with the client's brand
   - Prompt to use: "Scan the entire project for any references to 'Lovable' (case-insensitive). Check all files including index.html, manifest.json, site.webmanifest, package.json, meta tags, favicons, footer components, comments, and any other location where Lovable branding may appear. For each occurrence found: 1. Remove or replace it with the client's actual brand name and assets 2. Replace the Lovable favicon with the client's favicon 3. Update the page title and meta description to reflect the client's business 4. Remove any 'Built with Lovable' or 'Powered by Lovable' text, links, or badges 5. Clean up any Lovable-specific comments in the codebase. Report all changes made so I can verify."

5. Vercel SPA Routing:
   - If there's no vercel.json in the project root, create one:
     { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
   - This prevents 404s when navigating directly to routes or refreshing

6. Dependency & Console Cleanup:
   - Remove unused dependencies from package.json (e.g. recharts if no charts exist, @tanstack/react-query if no API queries)
   - Note: if QueryClientProvider needs removing from App.tsx, that's handled by Agent 1
   - Scan src/ for console.log and console.warn statements and remove them (keep console.error in NotFound.tsx as intentional 404 logging)
   - Prompt to use: "Remove unused deps from package.json (check if recharts or @tanstack/react-query are actually used). Scan src/ for console.log/console.warn and remove them (keep console.error in NotFound.tsx)."

7. Font Loading Optimization:
   - If Google Fonts are loaded via @import in CSS, move them to index.html
   - Use <link rel="preconnect" href="https://fonts.googleapis.com"> and <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin> followed by the stylesheet link
   - Remove the @import line from the CSS file
   - This eliminates render-blocking font loading and prevents FOIT
   - Prompt to use: "Move Google Fonts from @import in CSS to index.html using <link rel='preconnect'> for fonts.googleapis.com and fonts.gstatic.com, then the stylesheet link. Remove the @import from the CSS file."

IMPORTANT for this sub-agent:
- READ each file before modifying
- Focus on public/, index.html, global CSS, manifest files, and image/iframe tags
- The Lovable branding check is a LAUNCH BLOCKER — be thorough

## Phase 4: Visual verification + build
After all sub-agents complete:

1. Using Playwright, revisit every page that had issues:
   - Re-screenshot at desktop and mobile viewports
   - Confirm the visual issues from Phase 2 are resolved
   - Check that no new issues were introduced

2. Run `npm run build` — fix any errors.
3. Confirm no Lovable references remain: grep -ri "lovable" across the project.

4. Run a11y verification via browser_evaluate:
   - `document.querySelectorAll('img[alt=""]').length` → should be 0 (no empty alt text)
   - `document.querySelector('[href="#main"], .skip-to-content')` → skip-to-content link present?
   - `window.__consoleErrors?.length || 0` → any console errors remaining?

5. Report known limitations to the client:
   - Contact form uses mock submission if no real API endpoint exists (needs backend integration)
   - GDPR/cookie consent is a separate legal review task, not covered in code QA

Report a summary of:
- Issues found in visual audit (Phase 2)
- Fixes applied by each sub-agent (Phase 3)
- Verification results (Phase 4) — what passed, what still needs attention
- Known limitations flagged for client awareness
```

---

## How the Sub-Agents Work

```
Timeline:

MAIN THREAD ──────────────────────────────────────────────────────────────►
  │ Phase 1: read all files              │ Phase 2: Playwright visual audit        │
  │ (parallel file reads)                │ (screenshot every page desktop+mobile)  │
  │ (+ form backend check)                │ (JS checks: overflow, lazy, opacity)   │
  │                                      │ (+ console errors, alt text, skip-link) │
  │                                      │ (compile findings summary)              │
  │                                                                                │
  │ Phase 3: Launch 3 sub-agents simultaneously (with visual context):             │
  │  ┌─── Agent 1: Responsive, Content, A11y & SEO (mobile + ErrorBoundary + alt + page titles) ─┐   │
  │  ├─── Agent 2: Visual, Layout & Header (desktop + 404 page styling) ───────┤   │
  │  └─── Agent 3: Assets & Polish (lazy + branding + deps + fonts + console) ──┘   │
  │                                                                                │
  │ Phase 4: Playwright re-verify + a11y verify + build                             │
```

Key rules that make this safe:
- Visual audit happens BEFORE agents launch (agents get real data, not guesses)
- Each agent targets DIFFERENT aspects of the codebase (no write collisions)
- Agent 1 touches page components, scroll behavior, ErrorBoundary, accessibility, and per-page SEO
- Agent 2 touches header, hero, animation code, and 404 page styling
- Agent 3 touches public assets, global CSS, config files, and dependencies
- Final Playwright verification catches anything agents missed or broke

---

## Why Playwright Changes Everything

Without Playwright, the agents do **static code analysis** — reading CSS classes and guessing what it looks like. They might:
- Miss a `z-index` conflict that causes overlapping only at certain widths
- Not realize an overlay is too dark because `bg-black/70` looks fine in code
- Miss horizontal overflow caused by a child element, not the container

With Playwright, the agents get **actual visual evidence**:
- "Mobile screenshot shows horizontal scroll at 375px — the hero section overflows"
- "Header screenshot during scroll shows a 1px border flash"
- "Hero overlay computed opacity is 0.75 — too dark, should be ~0.5"

This turns the QA from "scan code and hope" to "see the problem, fix the problem."

---

## Why 3 Sub-Agents (Not More)

- Each agent has startup overhead (reading context, understanding the project)
- 3 agents with clear category boundaries is the sweet spot
- More agents = overlapping concerns, potential file conflicts
- 3 agents cut the slowest phase (fixing issues) by ~3x
- The categories are naturally isolated: content vs visual vs assets
