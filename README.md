# Dwaar

![ECWOCS27](https://img.shields.io/badge/Program-ECWOCS27-1f6feb)
![License: MIT](https://img.shields.io/badge/License-MIT-green)
![CI](https://github.com/Rashtra03/dwaar/actions/workflows/ci.yml/badge.svg)

Entry passes and gate check-in for college events. Attendees register and get a QR pass. Organizers scan it at the gate with a phone or laptop camera, and each pass works once.

| Events | Pass | Gate |
| --- | --- | --- |
| ![List of upcoming events](docs/screenshots/events.png) | ![A pass with its QR code](docs/screenshots/pass.png) | ![Scanner showing an admitted pass](docs/screenshots/admitted.png) |

## What works today

- Organizer signup and login
- Creating events with a venue, time and capacity
- Attendee registration, with one pass per email per event
- QR pass with a typed code as a backup
- Gate scanner that says admitted, already used or not valid

## Built with

React, Vite and Tailwind CSS on the front end. Node.js, Express and MongoDB on the back end.

## Run it locally

You need Node.js 22.12 or newer, and MongoDB. Use a free MongoDB Atlas cluster, a local install, or `docker compose up -d`.

```bash
git clone https://github.com/Rashtra03/dwaar.git
cd dwaar
npm install
cp .env.example .env   # then set JWT_SECRET
npm run seed           # sample organizer and event
npm run dev
```

Open http://localhost:5173. The sample login is `demo@dwaar.test` with password `demo-password`.

Browsers allow camera access only on `localhost` or HTTPS. To scan with a phone, deploy the app first, or type the pass code instead.

## Tests

With MongoDB running:

```bash
npm test
```

The tests use a separate database, `dwaar_test`, and delete it when they finish. Set `TEST_MONGODB_URI` to use a different one, and never point it at real data.

## How the gate check works

The QR code holds only a random code, with no name or email. When it is scanned, the server looks for a pass with that code, for that event, that has not been used, and marks it used in the same database operation. If two gates scan one pass at the same moment, only one of them admits it.

Seat capacity is enforced the same way, so a rush of registrations cannot oversell an event.

## Project layout

```
server/src/routes    API endpoints
server/src/models    User, Event and Ticket
server/test          API tests
client/src/pages     One file per screen
client/src/index.css Colours, type and shared styles
```

## API

| Method | Path | Login | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | No | Create an organizer account |
| POST | `/api/auth/login` | No | Log in |
| GET | `/api/events` | No | Upcoming events |
| GET | `/api/events/:id` | No | One event |
| POST | `/api/events/:id/register` | No | Get a pass |
| GET | `/api/tickets/:code` | No | View a pass |
| POST | `/api/events` | Yes | Create an event |
| GET | `/api/events/mine` | Yes | Your events |
| GET | `/api/events/:id/summary` | Owner | Registration and check-in counts |
| POST | `/api/events/:id/checkin` | Owner | Check in a code |

## Deploy

One web service runs both the API and the website.

- Build command: `npm ci --include=dev && npm run build`
- Start command: `npm start`
- Environment: `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, `TRUST_PROXY=1`

## Current limits & contribution ideas

This is intentionally an early, focused version built for open-source contributions under **ECWOCS27**. Passes are not emailed, email addresses are not verified, anyone can create an organizer account, there is no password reset, and events cannot yet be edited or deleted.

Good areas for contributors include:

- Event edit, delete, and search/filter features
- Exporting attendee/check-in lists (CSV)
- Printable / downloadable QR pass view
- Email delivery or pass recovery flows
- Scanner UX, accessibility, and test coverage improvements

Check the repository's **Issues** tab before starting work.

## ECWOCS27

Dwaar is part of **ECWOCS27** (Elite Coders Winter of Code).

- **Project Admin:** [@Rashtra03](https://github.com/Rashtra03)
- **How to participate:** Browse open issues labeled `ecwocs27`, comment to get assigned, and open a PR after assignment. See [CONTRIBUTING.md](CONTRIBUTING.md) for the full workflow.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md), the [code of conduct](CODE_OF_CONDUCT.md), and our [security policy](SECURITY.md).

## License

[MIT](LICENSE)
