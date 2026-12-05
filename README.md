# CivicWatch Zambia

CivicWatch is a small web app for reporting problems on the street and following what the council does about them. This build is set up for **Lusaka City Council**, with the city's clean-up first: overflowing bins, illegal dumping and blocked drainage, alongside potholes and broken streetlights.

A resident sends a photo, a map pin and a landmark, and gets a reference number such as `CW-2026-000123`. Anyone can look that number up. Council staff sign in to move the report through a status and to leave a public note. A progress page gives the Mayor's office a single glance at open work, resolved work, and where the bins, dumping and drains are piling up.

It runs on one computer. Reports sit in a SQLite file. Photos sit in a folder next to it. There is no hosted database and no paid platform to sign up for.

## For the Mayor's office

Lusaka has put cleaning up the city in public view. Residents still report an overflowing bin, a heap of dumped waste or a blocked drain by phone, radio or a message that never becomes a list. The desk cannot see the queue. A briefing cannot show, from the same list, what came in and what was finished.

CivicWatch is a front door for that clean-up.

- **Residents become the council's eyes.** Someone with a phone can send a photo, drop a pin, and name a landmark. Formal addresses are optional, because many places in Lusaka do not have one. The photo is reduced on the phone before it is sent, so a slow connection can still carry it. They leave with a reference number.
- **Staff get a work queue.** New reports show up with bins, dumping and drainage first. The desk sets a status, writes a note the resident can read, or marks a duplicate so the same heap is not counted twice. Residents cannot change a status.
- **Leadership can see progress.** The clean-up progress page shows reports by constituency and by category, how many are resolved, the average time from receipt to resolved, and the open cleanliness reports on a map. It is a briefing view of what is in this system. It is not a census of the city, and the sample reports loaded for a demo are not official statistics.

This is a pilot, not a replacement for the works yard. It does not dispatch trucks, send SMS, take payment, or close a job in the council's existing stores system. It is the public record of what was reported and what the desk said happened.

The figures on the progress page are calculated from the reports in the local database. When you first start the app they include invented sample reports, labelled as samples, so the map is not empty. Delete those before anyone treats the page as a report to the city.

## Run it locally

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:4721](http://localhost:4721).

The first start creates `data/civicwatch.sqlite`, builds sample photos, and loads sample reports for Lusaka. Later starts reuse that file.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server on port 4721 |
| `npm test` | Core flow tests |
| `npm run build` then `npm start` | Production mode, same port |
| `npm run reset` | Deletes the local database and photos |

Stop the server before `npm run reset`, then start it again. The sample Lusaka reports load once the database is empty.

To start with an empty city instead of samples, set `CIVICWATCH_SKIP_SEED=1` before the first start, after deleting `data/`. The staff login is still created.

## Demo staff login

Residents do not sign in. Staff do.

| | |
| --- | --- |
| Username | `desk` |
| Password | `LusakaDesk2026` |
| Name on the queue | Council desk |

On a development server the login page shows this password. A production build (`npm start`) hides it. Change it before any real pilot: set `STAFF_USERNAME` and `STAFF_PASSWORD` in the environment, delete `data/`, and start again. The password is stored only as a hash, and only at the moment the database is first created.

## What you can click through

1. **Report an issue.** Photo, category (clean-up categories are first), map pin, landmark, short description, optional name and phone. The phone is not shown on the public pages.
2. **Reference number.** After sending, the resident sees `CW-2026-…`.
3. **Reports.** A public list and map, with counts by status and filters for category, status and constituency. "Clean-up" keeps bins, dumping and drainage.
4. **Clean-up progress.** Counts, average time to resolve, constituencies, categories, and open cleanliness reports on the map.
5. **Track.** Look up a reference and read the status history.
6. **Staff queue.** Sign in, open a report, change the status, add a public note, or mark it as a duplicate of another reference. Rejected reports need a public reason.

Statuses: Received, Under review, Assigned, In progress, Resolved, Rejected.

## Areas

Reports are grouped by Lusaka parliamentary constituency. These seven names are real constituencies, and the app files each pin under the nearest centre:

- Chawama
- Kabwata
- Kanyama
- Lusaka Central
- Mandevu
- Matero
- Munali

Sample landmarks include Kabulonga on Alick Nkhata Road, Kabwata market, Kanyama, Matero market, Chawama, Mandevu, Ngombe, Chelstone, Libala, Chilenje and the Cairo Road area. **Kabulonga is not stored here as its own constituency.** A Kabulonga pin falls under Munali only because that centre is the nearest in this list.

That grouping is approximate. Ward boundaries are revised, and some neighbourhoods sit near a border. **Confirm the ward list with Lusaka City Council before a pilot.** To use another set of areas, edit `src/lib/areas.ts`. The bounding box in that file is greater Lusaka; pins outside it are refused.

## Sample data

The sample reports are fiction, written so a demonstration has a queue and a few hotspots (Kanyama carries the most open cleanliness reports). Each sample card is marked **Sample**. The progress page says the figures include samples and are not official city statistics.

A report a resident sends during the demo is not marked Sample. It shows up in the list, on the map, and in the progress counts.

## Abuse limits on the public form

- At most 8 reports an hour from one address (the first address in `X-Forwarded-For` if that header is present, otherwise the local connection).
- Photos must be JPEG, PNG or WebP, at most 8 MB. The server resizes them to at most 1280 pixels, saves a JPEG, and drops camera metadata, including any GPS stored in the photo. The pin the resident placed is the location on the report.
- The browser also resizes the photo before upload when it can.
- A hidden field catches crude automated posts.
- The description, landmark and phone are checked for length and, for the phone, a Zambian mobile shape (`097…` or `+260…`).

## Tests

```bash
npm test
```

The tests cover the path a report actually takes: a dumping report is stored with a reference number, the phone is absent from the public record, a staff login is required to change the status, the resident then sees the new status and the public note, duplicates and rejections are recorded, bad files and pins outside Lusaka are refused, the hourly limit trips, and the progress summary matches the sample plan (including illegal dumping, every constituency, and time to resolve).

## Languages

The interface is English. Every visible phrase lives in `src/lib/i18n/en.ts` and is read through `t("group.key")` in `src/lib/i18n/index.ts`.

Bemba (`bem`) and Nyanja (`ny`) are reserved. To add one, copy the English object, translate the values, keep the keys, and put the object on `catalogs` in `src/lib/i18n/index.ts`. A missing key falls back to English, so a partial translation is safe. Plural phrases such as "1 day" / "2 days" are still chosen in `src/lib/format.ts` and would need a small follow-up for those two languages.

## A small server, later

On a VPS with Node 20:

```bash
npm install
npm run build
npm start
```

Put the `data/` directory on disk you back up. Put Caddy or nginx in front if you want HTTPS, and pass `X-Forwarded-Host` and `X-Forwarded-Proto` so sign-in returns to the public address. Point the site at port 4721, or change the port in `package.json`.

Optional environment variables, all with defaults:

| Variable | Default |
| --- | --- |
| `COUNCIL_NAME` | Lusaka City Council |
| `CITY_NAME` | Lusaka |
| `STAFF_USERNAME` | desk |
| `STAFF_PASSWORD` | LusakaDesk2026 |
| `STAFF_NAME` | Council desk |
| `CIVICWATCH_SKIP_SEED` | unset (samples load into an empty database) |

The map uses [OpenStreetMap](https://www.openstreetmap.org/copyright) tiles. That is fine for a pilot. A busy public site should move to a tile service the council is allowed to put under load. The attribution stays on the map.

Staff passwords and the session cookie are local. Sessions last seven days. Change the demo password before the site is reachable from the public internet, and do not leave the development login hint in front of real residents (production mode already hides it).

## Where the code lives

| Path | Role |
| --- | --- |
| `src/app` | Pages and the small set of form endpoints |
| `src/components` | Header, report form, map, cards |
| `src/lib/reports.ts` | Create a report, list it, update a status |
| `src/lib/summary.ts` | The leadership counts |
| `src/lib/areas.ts` | Constituencies and the Lusaka boundary |
| `src/lib/seed-data.ts` | The invented sample reports |
| `src/lib/i18n` | English copy, and the hook for Bemba and Nyanja |
| `data/` | SQLite database and photos (created on first run, not committed) |

Pages are rendered on the server. The phone only loads the map script on screens that have a map, and the report form script where a photo is compressed. Filters on the public list are ordinary links, so the list still works if the map is slow.
