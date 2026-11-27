// Full click-through of the CRM template against its in-memory demo data.
// usage: node flow-full.cjs <baseUrl> <outPrefix>   (needs puppeteer-core and Edge)
// Navigation changes only the #hash after the first load, because demo changes live in memory.
const puppeteer = require('puppeteer-core');
const [base, out] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    headless: 'new',
    defaultViewport: { width: 1400, height: 900 },
  });
  const page = await browser.newPage();
  const outside = [];
  page.on('pageerror', (e) => { failures++; console.log('[pageerror]', e.message); });
  page.on('dialog', (d) => d.accept());
  page.on('request', (r) => { const u = r.url(); if (/gravatar|favicon\.show|marmelab\.com/.test(u)) outside.push(u); });
  const check = (name, ok) => { if (!ok) failures++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`); };
  const step = async (name, fn) => {
    try { await fn(); } catch (e) {
      failures++; console.log(`FAIL ${name}: ${e.message.slice(0, 180)}`);
      await page.screenshot({ path: `${out}-fail-${name.replace(/\W+/g, '_')}.png` });
    }
  };
  const visible = async (xp, root = page) => {
    for (const e of await root.$$(`xpath/${xp}`)) { const b = await e.boundingBox(); if (b && b.width > 0) return e; }
    return null;
  };
  const click = async (text, tag = '*') => {
    const e = await visible(`.//${tag}[normalize-space(.)='${text}']`);
    if (!e) throw new Error(`"${text}" not found`);
    await e.click(); await sleep(600);
  };
  const body = () => page.evaluate(() => document.body.innerText);
  const has = async (t) => (await body()).includes(t);
  const go = async (hash) => { await page.evaluate((h) => { window.location.hash = h; }, hash); await sleep(1500); };
  const rows = () => page.$$eval('tbody tr', (trs) => trs.map((tr) => tr.innerText.replace(/\s+/g, ' ').trim()));
  const type = async (name, value, root = page) => {
    const input = await root.$(`[name="${name}"]`);
    if (!input) throw new Error(`input ${name} not found`);
    await input.click({ clickCount: 3 }); await page.keyboard.press('Backspace'); await input.type(String(value)); await sleep(150);
  };
  const dialog = async () => (await page.$('[role="dialog"]')) || page;

  await page.goto(`${base}/`, { waitUntil: 'networkidle2' }); await sleep(2500);

  await step('dashboard', async () => {
    const t = await body();
    check('leads page with 60 leads', /Leads\s*60/.test(t));
    check('four KPI cards', ['New leads (30 days)', 'Qualified leads', 'Hot leads', 'Deals won this month'].every((k) => t.includes(k)));
    check('no Atomic CRM / Marmelab branding visible', !/Atomic CRM|marmelab/i.test(t));
    await click('Hot'); await sleep(800);
    const hot = await rows();
    check(`Hot tab shows only hot leads (${hot.length})`, hot.length > 0 && hot.every((r) => r.includes('HOT')));
    await click('All'); await sleep(600);
    await (await page.$('input[placeholder="Search leads"]')).type('Maya Weber'); await sleep(1200);
    check('search finds the lead', (await rows()).length >= 1 && (await rows())[0].includes('Maya Weber'));
    const search = await page.$('input[placeholder="Search leads"]');
    await search.click({ clickCount: 3 }); await page.keyboard.press('Backspace'); await sleep(1200);
    check('clearing the search shows all leads again', /Leads\s*60/.test(await body()));
  });

  await step('leads: overdue tab and bulk status', async () => {
    await go('/');
    await click('Overdue'); await sleep(900);
    check('Overdue tab lists leads with overdue tasks', (await rows()).length > 0);
    await click('All'); await sleep(800);
    // The table re-renders after each tick: look the checkboxes up again before the second click.
    await (await page.$$('tbody tr [role="checkbox"]'))[0].click(); await sleep(500);
    await (await page.$$('tbody tr [role="checkbox"]'))[1].click(); await sleep(500);
    const firstTwo = (await rows()).slice(0, 2).map((r) => r.split(' ').slice(0, 2).join(' '));
    await click('Set status', 'button'); await sleep(700);
    await click('Hot', '*[@role="dialog"]//button'); await sleep(1500);
    const after = await rows();
    check(`bulk "Set status → Hot" updates both leads (${firstTwo.join(', ')})`, firstTwo.every((name) => after.some((r) => r.startsWith(name) && r.includes('HOT'))));
  });

  await step('add a lead', async () => {
    await go('/');
    await click('Add lead'); await sleep(1200);
    const d = await dialog();
    await type('first_name', 'Nina', d);
    await type('last_name', 'Testova', d);
    const email = await d.$('input[name="email_jsonb.0.email"]');
    if (email) { await email.type('nina@example.com'); }
    await click('Save', 'button'); await sleep(1800);
    await go('/contacts');
    check('new lead appears in contacts', await has('Nina Testova'));
  });

  await step('contact page: note, status, tag, task', async () => {
    await go('/contacts/1/show'); await sleep(800);
    await (await page.$('textarea[name="text"]')).type('Called them about the spring campaign.');
    await click('Add this note', 'button'); await sleep(1500);
    check('note added', await has('Called them about the spring campaign.'));
    await click('Add task', 'button'); await sleep(1200);
    const d = await dialog();
    await type('text', 'Send the revised quote', d);
    await click('Save', 'button'); await sleep(1500);
    check('task added', await has('Send the revised quote'));
  });

  await step('a note without text is refused', async () => {
    await go('/contacts/2/show'); await sleep(800);
    await click('Add this note', 'button'); await sleep(800);
    check('"Write a note first" shown', await has('Write a note first'));
  });

  await step('create a company', async () => {
    await go('/companies/create'); await sleep(1200);
    await type('name', 'Acme Design Co');
    await click('Create Company', 'button'); await sleep(1800);
    await go('/companies'); await sleep(800);
    check('new company listed', await has('Acme Design Co'));
  });

  await step('create a deal', async () => {
    await go('/deals/create'); await sleep(1500);
    const d = await dialog();
    await type('name', 'Logo refresh for Acme', d);
    // Company is required: pick the one created above.
    await (await d.$('[role="combobox"]')).click(); await sleep(400);
    await page.keyboard.type('Acme'); await sleep(1000);
    await click('Acme Design Co', '*[@role="option"]');
    await click('Save', 'button'); await sleep(1800);
    await go('/deals'); await sleep(1000);
    check('new deal on the pipeline', await has('Logo refresh for Acme'));

    await go('/deals/create'); await sleep(1200);
    await type('name', 'Deal without company', await dialog());
    await click('Save', 'button'); await sleep(800);
    check('a deal without a company is refused', await has('Required'));
    await click('Cancel', 'button');
  });

  const pressDelete = async () => {
    await click('Delete', 'button'); await sleep(800);
    const confirm = await visible(".//*[@role='dialog' or @role='alertdialog']//button[normalize-space(.)='Confirm' or normalize-space(.)='Delete']");
    if (confirm) { await confirm.click(); }
    await sleep(1500);
  };

  // Delete buttons live on the edit pages (the show page's URL minus "/show").
  const toEditPage = async () => { await go(new URL(page.url()).hash.slice(1).replace(/\/show$/, '')); await sleep(800); };

  await step('company activity shows only that company', async () => {
    await go('/companies/1/show'); await sleep(1200);
    const t = await body();
    check('Northwind Foods activity has no other company\'s deals', t.includes('Northwind Foods') && !/— (Pioneer Energy|Summit Legal|Juniper Hotels)/.test(t));
  });

  await step('delete rules', async () => {
    await go('/companies/1'); await sleep(800);
    await pressDelete();
    check('a company with contacts / deals is refused', await has('still has contacts or deals'));
    await go('/companies'); await sleep(800);
    check('Northwind Foods still listed', await has('Northwind Foods'));

    await go('/companies/create'); await sleep(1000);
    await type('name', 'Empty Company Ltd');
    await click('Create Company', 'button'); await sleep(1800);
    await toEditPage();
    await pressDelete();
    await go('/companies'); await sleep(800);
    check('an empty company is deleted', !(await has('Empty Company Ltd')));

    await go('/contacts'); await sleep(1000);
    await click('Nina Testova'); await sleep(1200);
    await toEditPage();
    await pressDelete();
    await go('/contacts'); await sleep(1000);
    check('a contact is deleted (with its notes and tasks)', !(await has('Nina Testova')));
  });

  await step('no outside lookups', async () => {
    check(`no requests to gravatar / favicon.show / marmelab (${outside.length})`, outside.length === 0);
  });

  await browser.close();
  console.log(failures ? `\n${failures} FAILED` : '\nall passed');
  process.exit(failures ? 1 : 0);
})();
