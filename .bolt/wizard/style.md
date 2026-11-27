## all-styles

The chosen style's numbers are ALREADY applied by Prompify: `THEME_MODE` and, in `src/theme.css`,
the font, base text size (every rem size scales with it), heading weight (page titles), letter
spacing, card padding, button / input padding and height, corner radius, button shape, badge shape
and shadows. `src/index.css` already applies them to the components. Do not edit those values.

Your job is what variables cannot express: the character of the style. The components (tables,
forms, buttons, dialogs, sheets, tabs, menus) live in the package `prompify-crm-kit` in
`node_modules` — never edit it. Restyle in this order and stop when the app clearly feels like the
style:
1. **`data-slot` rules in `src/index.css`** (after the existing ones, unlayered so they win). The
   package's slots: `button`, `input`, `textarea`, `select-trigger`, `select-content`, `card`,
   `card-header`, `card-title`, `card-content`, `table-container`, `table`, `table-header`,
   `table-head`, `table-row`, `table-cell`, `dialog-content`, `sheet-content` (the side sheets for new
   contact / task), `popover-content`, `dropdown-menu-content`, `dropdown-menu-item`, `tabs-list`,
   `tabs-trigger` (active: `[data-active]`), `checkbox`, `avatar`, `pagination-link`, `separator`.
   Badges have no slot — style them where the template renders them (the leads page `StatusPill`,
   tags/TagChip.tsx, the count badge in dashboard/LeadsDashboard.tsx). Use theme variables only
   (`rgb(var(--primary))`, `var(--radius)`…).
2. **`className` on the template's own screens** — they are in this project: layout/Header.tsx (the
   top bar), dashboard/LeadsDashboard.tsx + LeadKpiCards.tsx, contacts/ContactListContent.tsx,
   companies/CompanyCard.tsx, deals/DealColumn.tsx + DealCard.tsx, contacts/ContactAside.tsx,
   layout/Mobile*.tsx: spacing, borders, emphasis.
3. **The leads page** (dashboard/*): KPI card layout, the tabs, the table density.

Keep: every screen, button and rule, the data provider, the labels in englishCrmMessages.ts, the
package's components (no other UI library, no copies of the package's components), the phone layout.
Read-only: `src/lib/**`, `src/hooks/**`, `providers/fakerest/**`, `providers/prompify/api.ts`,
`src/shadcn-tailwind.css`.

Current look (for orientation):
- Header: a full-width bar in `bg-brand-secondary` — logo + title left, text tabs centre (active one
  underlined in `border-highlight-strong`), theme switch / refresh / avatar right.
- Leads page: title + count badge, four KPI cards with trend lines, pill tabs (`tabs-list`, active
  tab `bg-highlight`), search right; a bordered table card with status pills and a row menu.
- Contacts: a list with avatars and status dots; contact page = a main card (notes) + a plain aside.
- Companies: a grid of cards; deals: kanban columns of small cards.
- Buttons `rounded-md` 36px; cards `rounded-xl` with a 1px outline; inputs 36px with a border.

## apple

Calm, airy, premium.
- Header: `backdrop-filter: blur(20px)` on `rgb(var(--secondary) / 0.85)`, sticky (`position: sticky;
  top: 0; z-index: 20`), tabs `font-weight: 500`, active underline thinner (1px).
- Tables: no outer outline, rows 52px, header in `text-muted-foreground` small caps
  (`font-size: 0.75rem; letter-spacing: 0.04em; text-transform: uppercase`), hairline row dividers.
- Cards: no outline (`outline: none`), `box-shadow: var(--shadow-card)`, `border-radius: 18px`.
- Inputs: `background: rgb(var(--muted)); border-color: transparent; border-radius: 12px`, focus ring
  `0 0 0 4px rgb(var(--primary) / 0.2)`.
- Dialogs and sheets `border-radius: 20px`. Page titles `font-size: 1.75rem; letter-spacing: -0.02em`.

## airbnb

Warm, friendly, rounded.
- Cards `border-radius: 16px` with the layered shadow (already set); KPI cards, company cards and deal
  cards lift on hover (`transition: transform .15s; transform: translateY(-2px)`).
- Buttons: primary `font-weight: 600`; outline buttons `border-color: rgb(var(--foreground) / 0.2)`,
  hover `border-color: rgb(var(--foreground))`.
- Header tabs pill-shaped: active tab `background: rgb(var(--accent)); color:
  rgb(var(--accent-foreground)); border-radius: 999px` instead of the underline.
- Tables: rows 48px, rounded table card (`border-radius: 16px; overflow: hidden`).
- Inputs: visible 1px border, focus `border-color: rgb(var(--foreground))`.

## stripe

Precise, refined, trustworthy.
- Tables: hairline borders, header `background: rgb(var(--muted))`, amounts and dates right-aligned
  with `font-variant-numeric: tabular-nums` (deal amounts, column totals, KPI numbers).
- Buttons: primary with `box-shadow: 0 1px 2px rgb(0 0 0 / 0.12)`; outline on `rgb(var(--card))`.
- Cards: `border: 1px solid rgb(var(--border)); box-shadow: var(--shadow-card)`, radius as set.
- Inputs: focus `box-shadow: 0 0 0 3px rgb(var(--primary) / 0.2)`.

## notion

Quiet, document-like.
- No shadows: cards `box-shadow: none`, outline `rgb(var(--border))`.
- Header: thin (`padding-block` smaller), bottom border `1px solid rgb(var(--border))`, tabs 0.875rem.
- Tables: no outer outline, row dividers only, rows 40px.
- Notes read like a document: note text `font-size: 1rem; line-height: 1.7`.
- Buttons: outline → ghost (transparent, hover `rgb(var(--muted))`); primary small and solid.

## linear

Dense, precise, dark.
- Everything one step denser: rows 36px, header tabs `padding-block: 0.5rem`, page titles 1.25rem.
- Header flush with `border-bottom: 1px solid rgb(var(--border))`.
- Cards: `border: 1px solid rgb(var(--border)); box-shadow: none`; deal cards compact.
- Buttons in list headers smaller (`min-height: 1.75rem`); outline
  `background: rgb(var(--foreground) / 0.04)`.
- Status pills and tags: small, `font-weight: 500`, square-ish (`border-radius: 4px`).

## figma

Playful and bold.
- Buttons pill (already); outline `border: 2px solid rgb(var(--foreground))`.
- KPI cards `border-radius: 24px`, the trend line thicker (`stroke-width: 2.5`).
- Leads tabs pill-shaped; active tab `rgb(var(--accent))` with `font-weight: 600`.
- Status pills and tags pill-shaped, `font-weight: 600`.

## spotify

Bold, dense, dark.
- Tables: no borders, rows brighten on hover (`filter: brightness(1.15)`).
- Page titles `font-weight: 800; font-size: 2rem`; KPI numbers `font-weight: 800`.
- Buttons pill (already), primary `font-weight: 700`.
- Header black-ish (`rgb(var(--secondary))`), active tab bold.

## framer

Cinematic, dark, motion-forward.
- Cards, dialogs and sheets `border-radius: 16px; border: 1px solid rgb(var(--border))`.
- Buttons pill (already); outline frosted (`background: rgb(var(--foreground) / 0.08);
  backdrop-filter: blur(8px)`).
- Motion: cards and table rows `transition: transform .2s, background .2s`; KPI and deal cards
  `transform: scale(1.01)` on hover (CSS only).
- Page titles `letter-spacing: -0.02em; font-size: 1.75rem`.

## raycast

A precision instrument.
- Cards and dialogs: `border: 1px solid rgb(var(--border))` with the inset highlight shadow (already set).
- Status pills and tags as keyboard keys: `border: 1px solid rgb(var(--border)); background:
  rgb(var(--muted)); border-radius: 6px; font-weight: 500`.
- Buttons: hover `opacity: .85`. Compact rows (40px).

## supabase

A developer tool.
- Cards and tables `border-radius: 6px; border: 1px solid rgb(var(--border)); box-shadow: none`.
- Emails, phone numbers, amounts and dates in `font-family: ui-monospace, monospace;
  font-size: 0.8125rem`.
- Active header tab: `border: 1px solid rgb(var(--primary) / 0.4); background:
  rgb(var(--primary) / 0.1); color: rgb(var(--primary)); border-radius: 6px` instead of the underline.
- Buttons: primary pill (already); outline pill with a 1px border.
