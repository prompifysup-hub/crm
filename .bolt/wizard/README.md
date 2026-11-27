# Wizard mapping files

How each wizard answer changes this template. One file per question. Prompify reads them while it
imports the template (they are never copied into the user's project) and adds only the parts that
match the user's answers to the AI's instructions:

| File | Sent to the AI | Covers |
|---|---|---|
| `description.md` | always | The backbone: how the user's description adjusts the placeholders (defaultConfiguration.ts, wording, sample data) and the logic, what must never change (the data rules), and recipes for common requests (extra fields, products / quotes, a public lead form, follow-up reminders, reports…). |
| `colours.md` | when the user picked colours or a style | What Prompify already set in `src/theme.css` (both modes) and where each colour shows. |
| `style.md` | `## all-styles` plus the section of each style picked (`## apple`, `## airbnb`…) | What Prompify already set (mode, type, spacing, shapes) and how to restyle this template — mostly through `data-slot` rules in `src/index.css`, because the components live in the `prompify-crm-kit` package. A style without a section here falls back to the full design file in Prompify. |
| `audience.md` | the section for the answer (`## team`, `## customers`, `## both`) | Always a staff tool; what to add when customers should reach the business (a public lead form). |

Section headings (`## <id>`) are how Prompify finds the parts to send, so keep them exactly.

What Prompify applies by itself, with no AI tokens: `src/theme.css` (colours for light and dark,
font, base size, heading weight, letter spacing, card and control padding, radius, button and badge
shape, shadows) and `THEME_MODE` in `src/prompify-settings.ts` (the mode on the first visit).
