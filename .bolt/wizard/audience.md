## team

The default: an internal tool for the business's sales / client team. Nothing to switch (this
template has no audience setting).
- Wording for the team (englishCrmMessages.ts): what they call contacts (clients, leads, patients,
  buyers), companies (accounts, organisations, households) and deals (projects, jobs, opportunities).
- The `sales` sample rows are the team; the first row is the signed-in user.

## customers

The business wants its customers to reach it (enquiries from a website, a booking request, a contact
form). The CRM itself stays a staff tool — customers never see it.
- Build recipe C (public lead form at `/#/contact-us`) in description.md: a visitor's details become a
  lead with source "website" and their message as a note, so it shows up on the leads page (New tab).
- Word the form for the business ("Request a quote", "Book a viewing", "Ask a question") — texts in
  englishCrmMessages.ts under a new `crm.public` group.
- Mention in your reply: there is no login, so anyone with the CRM's main link can see and change all
  data; only share the `/#/contact-us` link publicly.

## both

Staff use the CRM, and customers can send enquiries.
- Team wording as in `team`; recipe C for the public form as in `customers`.
- Same limitation to mention: no login — share only the form's link publicly.
