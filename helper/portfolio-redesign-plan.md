# Portfolio evolution plan — The Engineering Studio

## Codebase baseline

- React 18, TypeScript, Vite 6, Tailwind 4, Framer Motion/Motion, Radix UI, and Netlify functions. `Home.tsx` composes the single page; React Router is mounted but no additional route is defined.
- `src/data/profile.ts` is the source for identity, experience, skills, achievements, projects, links, and chatbot facts. Existing screenshots and profile artwork live in `src/assets`.
- `src/segments` owns the page sections. Existing project cards and professional project dialogs should be enhanced in place. `src/styles/theme.css`, `src/index.css`, and `useTheme` own colors, global styles, and theme switching.
- The dock, terminal, contact form, particle signature, and Ask About Me chat already work. Preserve their data flow and integrations (`netlify/functions/contact.ts` and `chat.ts`).
- `index.html` contains basic title/viewport metadata and Google Fonts. Existing accessibility includes labels, tooltips, and reduced-motion handling in some animations; later phases should audit this comprehensively.
- The former `md:w-[80rem]` shell could overflow tablet viewports. Section spacing and headings were inconsistent, and dark surfaces skewed blue rather than neutral.

## Phase 1 — foundation (implemented)

- Use one adaptive 1320px maximum shell with 16–32px responsive outer gutters. Align the Contact/particle area and fading side borders with that shell.
- Refine existing light and dark tokens toward a monochrome palette. Add shared spacing, grid, heading, easing, and duration tokens without replacing Tailwind or theme logic.
- Apply consistent responsive section padding and 24–32px semantic section headings. Keep current section content and interaction behavior intact.

## Phase sequence — implement separately, in order

1. **Hero (implemented):** promote the existing identity, image, verified introduction, and working actions into a compact editorial hero.
2. **Engineering bento (implemented):** compose About/current role and categorized skills from existing profile data; remove repeated content and rating-like claims.
3. **Experience (implemented):** emphasize the current role, keep previous roles readable, and present verified professional project details in a vertical case-study dialog. The source data does not identify separate business problems, engineering decisions, or outcome summaries for every project; those remain future content work.
4. **Personal projects (implemented):** feature Kryvex, LinkedLoom, MonWin, and Billety in an asymmetric grid; retain the other four in a visible archive. Separate previews from readable text and actions, add local sample interactions for MonWin and CSS Grid Playground, and retain screenshots, links, downloads, and verified highlights in the detail dialog. ApplyDock has no repository data or assets, so it is deferred.
5. **Achievements (implemented):** show the three verified milestones in a compact responsive grid after personal projects, retaining each title, description, and number without animated counters.
6. **Developer OS (implemented):** keep the dock's spring magnification and sound, replace the dead Blog link with real section navigation, track active sections, and size the dock for mobile safe areas. Add a local Ctrl/Cmd+K palette for sections, projects, technologies, and existing links. Replace the terminal's timed script with predefined portfolio commands and accessible links; no shell or backend execution.
7. **Contact/footer (implemented):** align the form, factual availability details, and interactive terminal; bind labels to fields, clarify send feedback, and preserve the contact endpoint and payload. Keep the full-width particle signature, defer its initial build until visible, and provide a larger static reduced-motion fallback. Size and position Ask About Me above the dock on smaller screens with keyboard focus return; leave its backend unchanged. The existing contact function has no server-side spam control, so that remains a later security task.
8. **Motion (implemented):** use the installed Motion engine for active component transitions, shared timing tokens for CSS feedback, one short hero reveal, and a brief terminal response cue. Simplify the chat trigger, keep the dock's distance-based magnification, and pause meteors outside the hero or while the tab is hidden. Reduced-motion settings disable dock magnification, full-screen theme transitions, decorative CSS animation, and transform-based dialog/chat entrances; the particle footer already provides a static fallback.
9. **Responsive/accessibility (implemented in code; visual QA pending):** add a main landmark and skip link, improve keyboard focus and dialog sizing, make carousel controls available without hover, enlarge dock, chat, project, and preview touch targets, and improve small preview text contrast. Responsive CSS and narrow-width control fit were reviewed; visual checks at 360, 390, 768, 1024, 1440, and 1920px remain pending because this session has no browser surface.
10. **Performance (implemented; browser metrics pending):** a source-map audit found the complete 8.7 MB `tech-stack-icons` catalog in the bundle. Replacing it with a small local SVG set, removing unused router and icon imports, and trimming dead code reduced production JavaScript from 9,236.57 KB (2,856.38 KB gzip) to about 477 KB (154 KB gzip). Four displayed screenshots were resized and encoded at about 3,769 KB combined down to about 537 KB combined, with originals preserved and outputs visually inspected. Consolidated duplicate font requests, limited particle work on narrow screens and offscreen pointer moves, and memoized spoken chat text. LCP, CLS, and INP require a browser measurement and were not asserted.
11. **Final review (implemented; browser QA pending):** TypeScript, 23 tests, production build, and whitespace checks pass. The browser surfaces available to this session could not produce rendered checks or screenshots. Results, measurements, and deferred work are recorded in `helper/portfolio-redesign-report.md`.

Work one phase at a time. Preserve uncommitted changes. Do not commit or push unless requested separately.
