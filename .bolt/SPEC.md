# CRM template — function spec

The reference for what this template does, screen by screen, button by button. Every change to the
template must keep this spec true, and the test checklist at the end must pass before a change is
pushed. Kept in `.bolt/`, which Prompify does not import into the user's project (no token cost).

Based on Marmelab's Atomic CRM (MIT). React 19 + Vite + TypeScript + Tailwind 4 + ra-core (react-admin's
headless core) + FakeRest in the browser. The components (List, DataTable, forms, buttons, dialogs…)
come from the package **`prompify-crm-kit`** (repo prompifysup-hub/crm-kit), installed from
`https://codeload.github.com/prompifysup-hub/crm-kit/tar.gz/refs/tags/v1.0.0` — the only kind of URL
besides the npm registry that installs inside Prompify's in-browser preview. The package is not edited
by the AI (it is in `node_modules`); screens import from `prompify-crm-kit/admin/<name>` and
`prompify-crm-kit/ui/<name>`. All app code is in `src/components/atomic-crm/`.

---

## 1. Who uses it

| Role | Where | Signs in? |
|---|---|---|
| **Sales team member** | Everything | No login. The signed-in user is the **first row of `sales`** (providers/prompify/authProvider.ts); `CURRENT_USER` in currentUser.ts is only the fallback when the table is empty. |

There is no customer-facing part and no team-management screen: the team is the `sales` table, filled
with sample rows when the app is generated. Every record has a `sales_id` (its manager / owner).

---

## 2. Screens

Desktop layout: a top header with the app title and logo (`title`, `lightModeLogo`, `darkModeLogo` in
root/defaultConfiguration.ts), tabs **Dashboard · Contacts · Companies · Deals**, a light / dark switch,
a refresh button and the user menu. Routes are hash routes (`/#/contacts`, `/#/contacts/<id>/show`…).
Phone layout: see §2.6.

### 2.1 Leads dashboard — /
- **Four KPI cards** with a 30-day sparkline and a change vs. the previous 30 days
  (dashboard/LeadKpiCards.tsx):
  - **New leads (30 days)** — contacts whose `first_seen` is in the last 30 days.
  - **Qualified leads** — contacts whose status is in `qualifiedLeadStatuses` (default `warm`,
    `in-contract`).
  - **Hot leads** — contacts whose status is in `hotLeadStatuses` (default `hot`).
  - **Deals won this month** — deals in a won stage (`dealPipelineStatuses`, default `won`) updated this
    calendar month.
- Title **Leads n** (n = rows matching the tab and search), **Add lead** (opens the new-contact sheet),
  search box **Search leads** (name, email, company…).
- **Tabs**: **All**; **New** (`first_seen` in the last `newLeadDays`, default 7); **Hot** (`hotLeadStatuses`); **Assigned to me**
  (`sales_id` = the signed-in user); **Overdue** (leads with an unfinished task past its due date).
- **Table**: Customer (avatar + name), Company, Email, Status (pill in the status colour), Manager,
  Source, Created; row menu **⋯ → Open** (contact page) / **Edit**. Row click → contact page. Columns
  hide on narrower screens (Company / Manager below md, Email / Source below lg). Paging at the bottom.
- **Bulk actions** (tick rows): **Set status** (pick a note status), **Assign to** (pick an active team
  member), **Tag** (pick a tag), **Delete** (with confirmation; see the delete rules in §4).

### 2.2 Contacts — /contacts
- List: avatar, name, title @ company, tags, status dot, last activity, number of pending tasks.
  Search; sidebar filters: last activity (Today, This week, Before this week, Before this month,
  Before last month), status, tags, **With pending tasks**, **Managed by me**. Row selection with bulk
  **Tag**, **Export** (CSV) and **Delete**. **New contact** (sheet).
- **Contact page** (/contacts/<id>/show): header (avatar, name, title, company link), **notes**
  (write a note, pick a status — the contact's status follows its latest note — **Add this note**;
  an empty note is refused: "Write a note first"), notes list (edit / delete each). Side panel: personal
  info (emails, phones, gender, LinkedIn), background, tags (add / remove), **tasks** (**Add task**:
  type, text, due date; tick to mark done; edit / delete), manager, **Export vCard**, **Edit**.
- **Edit** (/contacts/<id>): the contact form + **Save** and **Delete**.

### 2.3 Companies — /companies
- Card grid (logo or initial, name, sector, number of contacts and deals); search; sidebar filters:
  size, sector, **Only mine**. **New company** (/companies/create: name required, logo, sector, size,
  website, LinkedIn, phone, address, revenue, tax id, description, context links, manager).
- **Company page** (/companies/<id>/show): header + tabs **Activity** (notes, new contacts and new deals
  of THIS company only), **Contacts** (with **Add contact**), **Deals**. Side panel with the company's
  details and **Edit**.
- **Edit** (/companies/<id>): the company form + **Save** and **Delete** (refused while the company has
  contacts or deals, see §4).

### 2.4 Deals — /deals
- **Pipeline**: one column per deal stage (`dealStages`) with the column's total amount; deal cards
  (name, company, amount, category). **Drag a card** to another column or position to change its stage
  / order. Search, **Only mine**, **New deal**. **Archived deals** link when any exist.
- **New deal** (dialog): name and **company required** ("Required" otherwise), contacts, category,
  stage, amount, expected closing date, description.
- **Deal dialog** (/deals/<id>/show): details, contacts, notes (add / edit / delete), **Archive** /
  **Unarchive**, **Edit** (/deals/<id>: the form + **Save** and **Delete**).

### 2.5 Tasks
No separate desktop page: tasks live on the contact page (§2.2) and drive the **Overdue** tab (§2.1).

### 2.6 Phone layout (narrow screens, `useIsMobile`)
A different shell (layout/Mobile*.tsx): bottom navigation **Dashboard · Contacts · Tasks** and a **+**
button (new contact / note / task). Dashboard = activity log and upcoming tasks
(dashboard/MobileDashboard.tsx); Contacts = a simple list → contact page with notes; Tasks = tasks by
due date (overdue, today, tomorrow, this week, later). Pull down to refresh. Companies open from links
only; there is no deals pipeline on phones.

---

## 3. Data (Prompify tables)

Loaded and saved by providers/prompify/index.ts (`SYNCED_TABLES`). Counters (`nb_contacts`,
`nb_deals`, `nb_tasks`) and `company_name` on contacts are computed when the app loads — never stored.
Outside Prompify the app runs on the in-memory demo in providers/fakerest/demoData.ts (a design studio:
3 team members, 12 companies, 60 contacts, 24 deals, 40 tasks, 110 notes; ids start at 1 like a real
table).

| Table | Holds | Links |
|---|---|---|
| `sales` | the team (first row = signed-in user) | — |
| `tags` | name + pastel colour | contacts.tags holds tag names |
| `companies` | name, sector, size, contact details, revenue… | sales_id |
| `contacts` | name, title, emails / phones (jsonb), status, source, tags, first / last seen | company_id, sales_id |
| `deals` | name, stage, categories, amount, expected closing date, archived_at, index (order in its column) | company_id, contact_ids, sales_id |
| `tasks` | type, text, due date, done date | contact_id, sales_id |
| `contact_notes` | text, date, status | contact_id, sales_id |
| `deal_notes` | text, date | deal_id, sales_id |

Value lists (in root/defaultConfiguration.ts, value / label pairs): company sectors, deal stages, deal
categories, won stages (`dealPipelineStatuses`), note statuses with colours (Cold / Warm / Hot / In
Contract), which statuses are qualified / hot and how recent a new lead is (leads page), task types, lead
sources (Website, Referral, LinkedIn…), currency, title (also the browser tab title) and logos. All
wording: providers/commons/englishCrmMessages.ts (leads page under `crm.leads`).

Look: src/theme.css (Prompify rewrites it from the palette + style; default = Atomic CRM's neutral
look) — primary = main buttons, brand secondary = header and phone bars, accent = active lead tab,
active menu underline and KPI trend lines. index.css maps the names and restyles the kit through its
data-slot attributes. Light / dark on first visit: THEME_MODE in src/prompify-settings.ts (stored as
`RaStoreCRM.theme`; the header switch changes it).

---

## 4. Rules (in providers/fakerest/dataProvider.ts, used by the demo AND by Prompify)

- A company **with contacts or deals cannot be deleted**: "This company still has contacts or deals.
  Move or delete them first."
- Deleting a **contact** also deletes its notes and tasks; deleting a **deal** also deletes its notes
  (no orphans). Company counters follow.
- Adding a note sets the contact's `status` and `last_seen` (done by notes/NoteCreate.tsx, not the
  data provider); adding / finishing / deleting tasks updates the contact's `nb_tasks`.
- A note needs text; a deal needs a name and a company; a company needs a name; a contact needs first
  and last name.
- Unarchiving a deal puts it back at the top of its stage column.
- No outside lookups: no Gravatar, no favicon / logo fetching, no attachments upload.

---

## 5. Not included (on purpose)

No login or sign-up; no team / user management screen (the `sales` rows are sample data); no file
attachments on notes; no email sending or inbox sync; no import from CSV; no reports beyond the KPI
cards; deals pipeline is desktop-only.

---

## 6. Test checklist

Automated: `node .bolt/test/flow-full.cjs <baseUrl> <outPrefix>` (needs puppeteer-core and Edge;
dev server on the demo data). 21 checks, all must pass:

1. Leads page shows 60 leads, the four KPI cards, no Atomic CRM / Marmelab branding.
2. Hot tab lists only hot leads; search finds "Maya Weber"; clearing the search shows all 60 again.
3. Overdue tab is not empty; bulk **Set status → Hot** on two rows updates both.
4. **Add lead** creates a contact that appears in Contacts.
5. Contact page: add a note, add a task; an empty note shows "Write a note first".
6. Create a company; create a deal for it (on the pipeline); a deal without a company is refused.
7. Company page activity shows only that company's items.
8. Deleting a company with contacts is refused (company still listed); an empty company is deleted;
   a contact is deleted.
9. No requests to gravatar / favicon.show / marmelab; no page errors.

By hand after a visual change: light and dark mode, a phone-width window (§2.6), drag a deal between
two columns.
