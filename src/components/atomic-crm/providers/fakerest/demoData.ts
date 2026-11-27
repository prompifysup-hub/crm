/*
 * Demo data used ONLY when the app runs outside Prompify (local preview). Inside Prompify everything
 * comes from the tables described in .bolt/prompt. Leave this file alone.
 *
 * A small design studio and its clients. Generated the same way on every load (seeded), with dates
 * relative to today so the dashboard's trend lines and the Overdue tab have data.
 */
import { add } from "date-fns";
import {
  defaultCompanySectors,
  defaultDealCategories,
  defaultDealStages,
  defaultLeadSources,
  defaultNoteStatuses,
  defaultTaskTypes,
} from "../../root/defaultConfiguration";
import type { ConfigurationContextValue } from "../../root/ConfigurationContext";
import type { Company, Contact, ContactNote, Deal, DealNote, Sale, Tag, Task } from "../../types";

export interface Db {
  companies: Company[];
  contacts: Contact[];
  contact_notes: ContactNote[];
  deals: Deal[];
  deal_notes: DealNote[];
  sales: Sale[];
  tags: Tag[];
  tasks: Task[];
  configuration: Array<{ id: number; config: ConfigurationContextValue }>;
}

// Small seeded random generator, so the demo is identical on every load.
let seed = 7;
const rand = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
const between = (min: number, max: number) => Math.floor(min + rand() * (max - min + 1));
const daysAgo = (days: number) => add(new Date(), { days: -days, hours: -between(0, 9) }).toISOString();
const daysAhead = (days: number) => add(new Date(), { days }).toISOString();

const FIRST = ["Ana", "Ben", "Chloe", "David", "Elena", "Farid", "Grace", "Hugo", "Iris", "Jonas", "Keiko", "Liam", "Maya", "Noah", "Olivia", "Pablo", "Quinn", "Rosa", "Sam", "Tara", "Umar", "Vera", "Will", "Yara", "Zoe"];
const LAST = ["Alvarez", "Brooks", "Chen", "Dubois", "Evans", "Fischer", "Garcia", "Hughes", "Ito", "Jensen", "Kowalski", "Lopez", "Moreau", "Novak", "Okafor", "Patel", "Rossi", "Silva", "Turner", "Weber"];
const TITLES = ["Marketing Manager", "Founder", "Head of Product", "Operations Lead", "Brand Manager", "CEO", "Communications Director", "Office Manager"];
const COMPANIES = [
  ["Northwind Foods", "Portland"], ["Brightline Dental", "Austin"], ["Harbor & Oak Realty", "Seattle"],
  ["Lumen Fitness", "Denver"], ["Greenleaf Organics", "Boulder"], ["Atlas Logistics", "Chicago"],
  ["Cobalt Software", "San Jose"], ["Juniper Hotels", "Miami"], ["Maple Street Bakery", "Boston"],
  ["Summit Legal", "Phoenix"], ["Riverbend Clinic", "Nashville"], ["Pioneer Energy", "Houston"],
];
const NOTES = [
  "Intro call: they want to refresh their brand before the spring campaign.",
  "Sent the portfolio and two case studies. Follow up next week.",
  "Asked for a rough budget range; they mentioned around $20k.",
  "Met at the trade fair. Interested in a new website and print materials.",
  "Decision maker is the founder; needs approval from the board.",
  "Happy with the first draft, small changes to the colour palette.",
  "Not a good time — revisit after their fiscal year closes.",
  "Requested a quote for packaging design.",
];
const TASKS = ["Send the proposal", "Call to discuss the brief", "Follow up on the quote", "Prepare the kick-off meeting", "Share the first mock-ups", "Ask for feedback on the draft"];
const DEALS = ["Website redesign", "Brand refresh", "Packaging design", "Spring campaign", "Brochure and flyers", "Mobile app UI", "Trade fair stand"];

export default function createDemoData(): Db {
  seed = 7;
  const sales: Sale[] = [
    { id: 1, user_id: "1", first_name: "Jane", last_name: "Doe", email: "jane@example.com", administrator: true, disabled: false, secondary_emails: [] },
    { id: 2, user_id: "2", first_name: "Marco", last_name: "Bianchi", email: "marco@example.com", administrator: false, disabled: false, secondary_emails: [] },
    { id: 3, user_id: "3", first_name: "Priya", last_name: "Shah", email: "priya@example.com", administrator: false, disabled: false, secondary_emails: [] },
  ] as Sale[];

  const tags: Tag[] = [
    { id: 1, name: "vip", color: "#eddcd2" },
    { id: 2, name: "returning-client", color: "#dbe7e4" },
    { id: 3, name: "partner", color: "#fde2e4" },
    { id: 4, name: "newsletter", color: "#c5dedd" },
  ] as Tag[];

  const companies = COMPANIES.map(([name, city], i) => ({
    id: i + 1,
    name,
    logo: null,
    sector: pick(defaultCompanySectors).value,
    size: pick([1, 10, 50, 250, 500] as const),
    website: `https://www.${name.toLowerCase().replace(/[^a-z]+/g, "")}.com`,
    linkedin_url: "",
    phone_number: `+1 555 01${String(i + 1).padStart(2, "0")}`,
    address: `${between(10, 990)} Main Street`,
    zipcode: String(between(10000, 99999)),
    city,
    state_abbr: "",
    country: "USA",
    description: "",
    revenue: pick(["$1M", "$10M", "$100M"]),
    tax_identifier: "",
    context_links: [],
    sales_id: (i % 3) + 1,
    created_at: daysAgo(between(60, 400)),
    nb_contacts: 0,
    nb_deals: 0,
  })) as unknown as Company[];

  const contacts = Array.from({ length: 60 }, (_, i) => {
    const company = companies[i % companies.length];
    const first_name = FIRST[i % FIRST.length];
    const last_name = LAST[(i * 7) % LAST.length];
    const first_seen = daysAgo(between(0, 60));
    company.nb_contacts = (company.nb_contacts ?? 0) + 1;
    return {
      id: i + 1,
      first_name,
      last_name,
      gender: pick(["male", "female", "nonbinary"]),
      title: pick(TITLES),
      company_id: company.id,
      company_name: company.name,
      email_jsonb: [{ email: `${first_name}.${last_name}@example.com`.toLowerCase(), type: "Work" }],
      phone_jsonb: [{ number: `+1 555 02${String(i + 1).padStart(2, "0")}`, type: "Work" }],
      background: "",
      acquisition: pick(["inbound", "outbound"]),
      avatar: undefined,
      first_seen,
      last_seen: first_seen,
      has_newsletter: rand() < 0.3,
      status: pick(defaultNoteStatuses).value,
      source: pick(defaultLeadSources).value,
      tags: rand() < 0.3 ? [pick(tags).id] : [],
      sales_id: company.sales_id,
      nb_tasks: 0,
      linkedin_url: null,
    };
  }) as unknown as Contact[];

  const contact_notes = Array.from({ length: 90 }, (_, i) => {
    const contact = contacts[between(0, contacts.length - 1)];
    const date = add(new Date(contact.first_seen), { days: between(0, 5) });
    const iso = (date > new Date() ? new Date() : date).toISOString();
    if (iso > contact.last_seen) contact.last_seen = iso;
    return { id: i + 1, contact_id: contact.id, text: pick(NOTES), date: iso, sales_id: contact.sales_id, status: pick(defaultNoteStatuses).value };
  }) as unknown as ContactNote[];
  // A contact's status follows its latest note.
  [...contact_notes]
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((note) => {
      (contacts[(note.contact_id as number) - 1] as Contact).status = note.status;
    });

  const deals = Array.from({ length: 24 }, (_, i) => {
    const company = companies[i % companies.length];
    company.nb_deals = (company.nb_deals ?? 0) + 1;
    const created_at = daysAgo(between(5, 90));
    return {
      id: i + 1,
      name: `${pick(DEALS)} — ${company.name}`,
      company_id: company.id,
      contact_ids: contacts.filter((c) => c.company_id === company.id).slice(0, 2).map((c) => c.id),
      categories: [pick(defaultDealCategories).value],
      stage: pick(defaultDealStages).value,
      description: "",
      amount: between(20, 400) * 100,
      created_at,
      updated_at: daysAgo(between(0, 30)),
      expected_closing_date: daysAhead(between(-10, 90)).split("T")[0],
      sales_id: company.sales_id,
      index: 0,
    };
  }) as unknown as Deal[];
  defaultDealStages.forEach((stage) =>
    deals.filter((d) => d.stage === stage.value).forEach((d, index) => (d.index = index)),
  );

  const deal_notes = Array.from({ length: 20 }, (_, i) => {
    const deal = deals[between(0, deals.length - 1)];
    return { id: i + 1, deal_id: deal.id, text: pick(NOTES), date: daysAgo(between(0, 20)), sales_id: deal.sales_id };
  }) as unknown as DealNote[];

  const tasks = Array.from({ length: 40 }, (_, i) => {
    const contact = contacts[between(0, contacts.length - 1)];
    contact.nb_tasks = (contact.nb_tasks ?? 0) + 1;
    return {
      id: i + 1,
      contact_id: contact.id,
      type: pick(defaultTaskTypes).value,
      text: pick(TASKS),
      due_date: i % 6 === 0 ? daysAgo(between(1, 7)) : daysAhead(between(0, 30)),
      done_date: undefined,
      sales_id: contact.sales_id,
      created_at: daysAgo(between(1, 30)),
    };
  }) as unknown as Task[];

  return {
    sales,
    tags,
    companies,
    contacts,
    contact_notes,
    deals,
    deal_notes,
    tasks,
    configuration: [{ id: 1, config: {} as ConfigurationContextValue }],
  };
}
