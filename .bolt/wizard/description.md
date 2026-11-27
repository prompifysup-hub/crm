## description

The user's description is the main spec. This CRM already works end to end (leads page with KPIs,
tabs and bulk actions; contacts with notes, tasks, tags and status; companies; a drag-and-drop deal
pipeline; a phone layout; and the data rules); adapt it in the order below and change code only when
a placeholder cannot express what the user asked for. All app code is in `src/components/atomic-crm/`
(paths below are relative to it).

### 1. Read the description for these signals

| The user says… | Change |
|---|---|
| The business / CRM name | `defaultTitle` in root/defaultConfiguration.ts (also the browser tab title) |
| Currency | `defaultCurrency` (ISO code, e.g. "EUR") |
| What they sell / their pipeline (e.g. enquiry → viewing → offer → sold) | `defaultDealStages` (value / label), `defaultDealPipelineStatuses` (the won stage values), `defaultDealCategories` |
| Their clients' industries | `defaultCompanySectors` |
| How they rate leads (cold / warm / hot, or new / contacted / qualified / customer) | `defaultNoteStatuses` (value, label, pastel colour), then `defaultQualifiedLeadStatuses` and `defaultHotLeadStatuses` (values from that list); `defaultNewLeadDays` if "new" means another period |
| Where leads come from (Instagram, walk-ins, trade fairs, referrals) | `defaultLeadSources` |
| What follow-ups they do (call, visit, quote, demo) | `defaultTaskTypes` |
| What they call things (clients, patients, buyers; projects, jobs, opportunities) | `resources.<table>.name` and field labels in providers/commons/englishCrmMessages.ts ("Contact \|\|\|\| Contacts" → "Client \|\|\|\| Clients"); the leads page under `crm.leads` |
| The team members | the `sales` sample rows (the first one is the signed-in user) |
| Extra data on people / companies / deals (birthday, budget, address, property type, licence no.) | Recipe A |
| Products, services, price lists, quotes | Recipe B |
| A web form / landing page that creates leads | Recipe C (see also audience.md) |
| Reminders, follow-up dates, "contact every N days" | Recipe D |
| Reports / sales by month / by team member / by source | Recipe E |
| Appointments / meetings with clients | Recipe F |
| A feature this template has (leads overview, statuses, tags, notes, tasks, overdue follow-ups, assign to a team member, pipeline, archive deals, export to CSV, vCard export, light / dark) | Nothing to build: adapt configuration, wording and sample data |

Sample data (the data action) must match the business: 3–5 team members (`sales`), 4–6 tags, 6–10
companies, 10–15 contacts (first_seen spread over the last 60 days, statuses and sources from the
config), 8–12 deals across the stages, 8–12 tasks (a few overdue), 8–12 contact notes, 4–6 deal notes.
Leave uuid references and sales_id null (Prompify links them); tags hold tag NAMES.

### 2. Order of work
1. root/defaultConfiguration.ts — title, currency, stages, categories, sectors, statuses (+ which are
   qualified / hot), sources, task types.
2. providers/commons/englishCrmMessages.ts — names first (resources.*.name), then labels and texts.
3. The data action — tables (see the template instructions) and sample rows.
4. Only then code, for missing features, following the recipes.

### 3. Never change (the stable core)
- `providers/prompify/index.ts` as the only data path (ADD tables to `SYNCED_TABLES`), and the rules
  in `providers/fakerest/dataProvider.ts` (read-only): a company with contacts or deals cannot be
  deleted; deleting a contact deletes its notes and tasks; deleting a deal deletes its notes;
  counters (nb_contacts, nb_deals, nb_tasks) and company_name are computed, never stored.
- The eight tables and their columns (ADD columns / tables, never rename or remove).
- `node_modules/prompify-crm-kit` (restyle via index.css, see style.md); no other UI library; do not
  create src/components/ui or src/components/admin.
- `src/theme.css` values and `src/prompify-settings.ts` (Prompify set them); no raw colours
  (colours.md); no wording in components (englishCrmMessages.ts).
- No login, sign-up, team-management screens, file attachments or email sending (Prompify has no
  auth, file storage or mail for generated apps).

### 4. Recipes for missing features

New resources follow `companies/` (list + show + create + edit): a folder with the screens using the
package's `List`, `DataTable`, `SimpleForm`, inputs; an `index.ts` exporting `{ list, show, create,
edit }`; a `<Resource>` in root/CRM.tsx (DesktopAdmin; MobileAdmin only if it is needed on phones); a
tab in layout/Header.tsx (`NavigationTab` + the `matchPath` list); the table in `SYNCED_TABLES` and the
data action; types in types.ts; labels in `resources.<table>` in englishCrmMessages.ts.

**A. Extra fields** (contact birthday, company VAT, deal budget…)
1. Column in the data action; field on the type in types.ts; label in `resources.<table>.fields`.
2. Input in `<resource>/<Resource>Inputs.tsx` (`TextInput`, `NumberInput`, `DateInput`,
   `SelectInput` with choices from defaultConfiguration.ts); show it in `<Resource>Show.tsx` or the
   aside (`ContactAside.tsx`, `CompanyAside.tsx`), or as a column on the leads table
   (dashboard/LeadsDashboard.tsx; hide on small screens: `className="hidden lg:table-cell"`).

**B. Products and quotes**
1. Table `products` (name, description, unit_price numeric, unit, active boolean) — a resource like
   companies but with a `DataTable` list.
2. Table `quotes` (reference, deal_id, contact_id, date, status draft / sent / accepted / declined,
   lines jsonb `[{ product_id, quantity, unit_price }]`, notes): screens under `quotes/`, a "Quotes"
   section in the deal dialog (deals/DealShow.tsx) with **New quote** prefilled with the deal.
3. Totals computed from lines in the screen (never stored); amounts formatted with the configured
   currency (`useConfigurationContext().currency` + `Intl.NumberFormat`).
4. Accepting a quote may move its deal to the won stage (ask: say so in your reply if you do).
   No PDF export or emailing — offer **Print** (`window.print()` on a print-friendly quote page).

**C. Public lead form** (visitors leave their details; a lead appears on the leads page)
1. A page outside the CRM layout: in root/CRM.tsx DesktopAdmin AND MobileAdmin add
   `<CustomRoutes noLayout><Route path="/contact-us" element={<PublicLeadForm />} /></CustomRoutes>`
   (ra-core `CustomRoutes`). Link: `<app url>/#/contact-us`.
2. The form (name, email, phone, company name, message) calls `useCreate("contacts", { data: {
   first_name, last_name, email_jsonb: [{ email, type: "Work" }], phone_jsonb: …, status: <first note
   status>, source: "website", first_seen: now, last_seen: now, tags: [] } })`, then adds the message
   as a contact note; shows a thank-you state. Required fields and email format validated.
3. Mention in your reply: no login, so anyone with the CRM's main link can also open the CRM itself.

**D. Follow-up reminders**
- Task-based (preferred): "contact every N days" = after a note is added, create a task due in N days
  (N per status or per contact in config); overdue tasks already feed the **Overdue** tab and the
  phone Tasks list. No push or email notifications — say so.

**E. Reports** — a new page (CustomRoutes inside the layout + a header tab): won deals per month,
pipeline value per stage, leads per source, deals per team member, computed with `useGetList` like
dashboard/LeadKpiCards.tsx. Draw bars with plain divs / SVG in theme colours (no chart library).

**F. Appointments** — table `appointments` (contact_id, title, starts_at, ends_at, location, notes);
a list grouped by day (like tasks/TasksListByDueDate.tsx) and an **Add appointment** button on the
contact page next to **Add task**. No calendar sync.

**G. Renaming** — englishCrmMessages.ts and defaultConfiguration.ts only; never edit wording inside
components.

### 5. Before finishing
- Every new button, form and page works end to end (create, edit, delete, validation, empty state).
- New tables are in `SYNCED_TABLES` and the data action with valid sample rows; config values used
  in sample rows exist in defaultConfiguration.ts.
- The delete rules still hold; counters are not stored.
- No raw colours, no wording in components.
- Mention the limitations that apply: no login (anyone with the link can use it), no team management
  (team = the `sales` rows), no attachments or email, changes by others appear after a reload.
