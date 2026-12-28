# Design system

Blogfolio is a personal editorial site with two practical goals: communicate development capability and make language-service work easy to understand and contact. The visual system should feel precise, readable, professional, and personal rather than like a generic SaaS dashboard.

## Theme system

Themes are defined as data in `src/lib/theme/palettes.ts` — the single source of truth. `src/lib/themes.ts` remains as a deprecated compatibility re-export. There are currently **23 themes**, including the World of Warcraft: Forever-inspired Mount Hyjal, Skyborne, and Timbermaw Hold palettes.

The runtime mechanism is:

1. The root layout renders `<ThemeStyles />`, a server-generated `<style>` block containing one `[data-theme="<id>"]` rule per theme, generated directly from the palette data (a `:root` rule mirrors welcome as the fallback default).
2. A tiny pre-paint script at the top of `<body>` reads the saved theme id from `localStorage` (`site:theme`) and sets the `data-theme` attribute on `<html>` before first paint, so there is no theme flash.
3. Selecting a theme through `useTheme` sets the `data-theme` attribute and persists the id to `localStorage`. Clearing reverts to the welcome default.
4. Components use Tailwind utilities whose colors resolve through the CSS variables.

The server does not participate in theme selection; `<html data-theme="welcome">` is the SSR default and carries `suppressHydrationWarning` because the pre-paint script may change it before hydration. There is no theme cookie. Do not add palette variables to `globals.css`; edit `src/lib/theme/palettes.ts`, the active source of truth.

### Theme drawer

The painter’s palette opens a lazy-loaded dialog. Each preview has its own `data-theme` scope. Five overlapping swatches show the heading color, three accents and button color against that theme’s page background. The background determines the Light and Dark filters and the CSS `color-scheme` used by native controls and the homepage landscape.

Swipe, drag or use the paging buttons to browse. Tab enters the row at the selected theme when visible. Left, Right, Home and End move focus. Enter or Space applies the focused theme and keeps the drawer open for comparison. Escape or a click outside closes it.

## Color tokens

The active custom token groups are:

| Token | Typical utilities | Role |
| --- | --- | --- |
| `bg-100` | `bg-bg-100` | Page background |
| `bg-200` | `bg-bg-200` | Elevated surfaces and cards |
| `bg-300` | `bg-bg-300` | Additional contrast and controls |
| `headline` | `text-headline` | Headings and primary emphasis |
| `paragraph` | `text-paragraph` | Body and secondary text |
| `button` | `bg-button` | Primary action background |
| `buttonText` | `text-buttonText` | Primary action text |
| `link` | `text-link` | Links |
| `accent-100` | `text-accent-100`, `bg-accent-100` | Focus rings, scrollbars and landscape |
| `accent-200` | `text-accent-200`, `bg-accent-200` | Link hover text, markers and highlights |
| `accent-300` | `text-accent-300`, `bg-accent-300` | Strong accent/decorative use |
| `palette-border` | `border-palette-border` | Active palette selection |

Each theme supplies all twelve colors in six-digit hex. Keep existing IDs stable for returning readers. `tests/lib/themeContrast.test.ts` checks each theme for 4.5:1 contrast between text and its backgrounds, including button labels. It also checks focus and selection colors at 3:1 and catches duplicate palettes.

Use the custom tokens for site-level styling. Platform-specific controls, such as the GitHub action button and dark lightbox backdrop, currently use deliberate raw colors; they are not evidence that a general new color system is needed.

Several standard shadcn tokens are not defined by Blogfolio. Treat those as known cleanup work, not as a reason to introduce a second design system.

## Typography

Fonts are loaded in `src/app/layout.tsx`:

- IBM Plex Sans for body text, navigation, descriptions, and controls (`--font-sans`)
- Space Grotesk for display headings (`--font-display-family`, with `font-serif` retained as a compatibility alias)
- Geist Mono for code, dates, and technical labels (`--font-geist-mono`)

Use Space Grotesk for the main thesis and section titles, IBM Plex Sans for reading, and Geist Mono for short factual labels. The homepage thesis scales from 38–64px, article copy is 16px on small screens and 17px at desktop with a 42rem reading measure, and utility labels stay compact while retaining readable contrast. Do not use mono styling for ordinary paragraphs or every action.

## Layout and interaction

The development preview at `/card-designs` compares five card treatments using published posts and projects: open canvas, inset surface, compact horizontal, image-led, and type-first. The root layout uses a persistent profile sidebar with route-aware navigation and a palette control in the top-right rail. Page layouts must fit the main column left by the profile; project navigation stays in the content flow to keep screenshots readable. On mobile the sidebar becomes a compact profile and navigation header. Project galleries use a responsive 16:9 frame with `object-contain` so screenshots remain fully visible.

The homepage leads with “AI Engineer. / Korean ↔ English Services.” and a short introduction, followed by six project image tiles and three recent articles with dedicated homepage blurbs. Desktop uses five equal grid columns: the profile occupies the first, content spans the middle three, and the palette occupies the last. On `/writing`, the archive occupies the right column below the palette on wide screens. At widths up to 1100px or heights up to 440px, it expands in the flow above the articles. Keep primary navigation lower in the desktop profile rail and compact beneath the profile on mobile.

The `/projects` gallery presents the newest project first. Use the same keycaps as Work to switch between full-width previews and a compact list. Project names and descriptions remain visible without hover. Visitors can swipe, drag or use arrow keys to browse screenshots. Load extra screenshots on demand and respect reduced motion. The ASTUTR work overview remains at `/projects/astutr`.

Important existing interaction systems include:

- keyboard-aware mobile navigation
- keyboard and focus-aware theme drawer
- carousels with button and drag interaction
- project screenshot slider and lightbox
- server-rendered Writing pagination and expandable yearly archive

Preserve these interaction/accessibility behaviors when changing surrounding layouts.

## Current blog styling

The blog body renders through a controlled component map in `PostContent`, producing consistent styling for:

- headings with anchors (level-2 through level-6)
- paragraphs
- unordered/ordered lists
- links
- strong and emphasis
- strikethrough
- inline and fenced code
- blockquotes
- thematic breaks (dividers)
- images
- GFM tables (scrollable wrapper, styled header row) and task-list checkboxes

The article body uses a 42rem reading measure. Its desktop table of contents appears only when the main column can fit both the text and navigation; the collapsible version stays in the article flow at narrower widths. See [content.md](./content.md) for the exact list of supported elements.

Phase 4 (PR #97) added editorial polish on top of this system, extended via PRs #101/#102 and the mobile reading pass:

- drop cap on the first paragraph of an article
- enlarged first letters — typographic scale refinement (lede `1.08em` + serif `::first-letter 3.4em`)
- responsive article title sizing and a reading-time badge
- richer blockquote treatment (accent background, rounded corner)
- scroll-spy table of contents (`BlogToc` on `xl`+ viewports + collapsible `BlogTocMobile` below `xl`)
- related posts (`Continue reading` in `BlogPostView`)
- figures with captions (`img` `alt` → `<figcaption>` inside `<figure>`)
- syntax-highlighted fenced code via `rehype-pretty-code` (`github-light`) and GFM tables/task lists/strikethrough via `remark-gfm`
- mobile reading pass — responsive rhythm (`my-5 sm:my-6`, `leading-7 sm:leading-8`, `text-[15px] sm:text-base`), heading scale, code/table overflow (`-mx-4 sm:mx-0`, `overscroll-x-contain`), inline-code wrapping, and `px-4 sm:px-6` layout

The following editorial embellishments remain **future work**, not current capabilities:

- pull quotes and more elaborate blockquote treatments (beyond the current accent-background style; `.article-body blockquote.pull` CSS exists but is not yet an authoring primitive — de-prioritized, no current use case)
- article-specific font variation

Callouts were dropped as not needed; figures with captions, related posts, and the mobile reading pass have shipped. No fully refined responsive article rhythm remains — mobile pass completed the editorial responsiveness.

When these are added, they should be designed as controlled Blogfolio article components, not scattered one-off classes in individual posts.

## Component conventions

- Prefer feature-oriented components under `src/components/`.
- Keep pure transformations in `src/lib/`.
- Use `TrackedLink` where an interaction should be sent to analytics.
- Use `cn` for conditional class composition.
- Keep public content rendering separate from client-only controls.
- Do not add a shadcn component merely because it exists in `src/components/ui`.
- Verify that a UI primitive's token classes are supported by the Blogfolio theme before using it.

## Future styling work

The blog is a supporting credibility surface for development and language-service work. Future article styling should optimize for:

1. professional readability
2. clear technical communication
3. visual evidence of care and craft
4. authoring simplicity
5. consistency across posts

The blog redesign phases (controlled renderer, editorial polish) are complete per `docs/roadmap.md`; remaining embellishments above are deferred refinements, not a pending redesign.
