## colours

The user's palette is ALREADY applied: Prompify rewrote `src/theme.css` from it (the chosen mode on
`:root`, the other mode in `.light` / `.dark`, used by the header's light / dark switch) and set
`THEME_MODE`. Do not edit that file's colour values and do not add colours anywhere else.

How the palette was mapped (for reference):

| Wizard colour | Theme variables → Tailwind classes | Where it shows in this app |
|---|---|---|
| Primary | `--primary` → `bg-primary` / `text-primary-foreground`, `text-primary`, `ring-ring` | The main actions only: Add lead, Save, Add this note, Create, links in notes, focus rings |
| Secondary | `--secondary` → `bg-brand-secondary` / `text-brand-secondary-foreground`; also lightly tints page, cards, muted fills and borders | The top header with the menu, the phone's top and bottom bars, the pull-to-refresh bubble |
| Accent | `--accent` → `bg-highlight` / `text-highlight-foreground`; `--accent-strong` → `text-highlight-strong`, `border-highlight-strong` | The active tab on the leads page; the underline of the active menu item and the KPI trend lines (accent-strong); for highlights you add |
| (from the style) | `--foreground`, `--muted-foreground` | Main and secondary text |
| (fixed meaning) | `--success` (`text-success`), `--warning` (`bg-warning`), `--destructive` (`text-destructive`) | KPI changes up (green) / down (red), the "archived deal" banner, errors |
| (data, not theme) | note status and tag colours in root/defaultConfiguration.ts / the `tags` table | Status pills and dots, tag chips (pastels) |

shadcn names keep their meaning: `bg-secondary` is the NEUTRAL button fill and `bg-accent` the subtle
hover — the brand colours are `brand-secondary` and `highlight`.

Rules:
- Balance the three colours: primary for the main action of each screen, bands and section headers
  in the secondary colour, `highlight` for active states, counts, badges you add and one standout
  element per screen (e.g. the deal pipeline's column totals). Do not make everything primary.
- Use only theme classes (`bg-background`, `bg-card`, `bg-muted`, `border-border`, `text-foreground`,
  `text-muted-foreground`, the pairs above; opacity works: `bg-highlight/20`). Never raw Tailwind
  colours (`bg-slate-500`, `text-green-700`) or hex / rgb values in screens.
- Text on a filled colour uses its pair: `bg-highlight` → `text-highlight-foreground`.
- Status colours stay pastel (they are drawn as light tints); if the palette suggests new statuses,
  change `defaultNoteStatuses`, not the theme.
- If a genuinely new colour role is needed (rare), add a variable to EVERY colour block in
  `src/theme.css` and a `--color-…` line in the `@theme inline` block of `src/index.css`.
