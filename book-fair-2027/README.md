# పుస్తకాల అర: Swecha at the 37th Vijayawada Book Festival

A 3-minute Telugu books game: 75-second quiz, six short reading steps, book wheel, photo certificate.

| Page | For |
|---|---|
| `/` | Visitors' phones (QR) |
| `/?kiosk` | Stall computers. Returns to the start after 90 idle seconds |
| `/tv` | TV: today's leaderboard and QR |
| `/poster` | QR poster with every step, A4 or A3. Visitors need only their phone |
| `/activity` | A3 paper activity, no phone or screen needed. Dot grid doubles as a survey |
| `/admin` | Insights, CSV, hide a name. Needs the admin key |
| `/admin#certificates` | Find a visitor by name and make their certificate again, with a new photo. Also makes one for anyone not in the list |
| `/admin?demo` | Same layout with invented sample numbers |

## Put it on Cloudflare
```sh
npm install
npx wrangler login
npx wrangler d1 create swecha-book-fair   # paste the database_id into wrangler.jsonc
npm run db:remote
npm run deploy
npx wrangler secret put ADMIN_KEY
```
Live at https://aplibrary.swechaap.org. That domain is in another Cloudflare account, so it arrives through Cloudflare for SaaS
(a custom hostname on our zone, and a CNAME on theirs). On your own account, change `routes` in `wrangler.jsonc` and `PUBLIC_URL`.

## Run the stall without internet
1. While online: `npm install`, and put `ADMIN_KEY=...` in `.dev.vars`.
2. Check that `PUBLIC_URL` in `public/config.js` is the live address. QR codes point there.
3. `npm run stall`. Plays are saved to `stall-data/` on this laptop.
4. Other stall devices on the same router open `http://<laptop-ip>:8787/?kiosk`.
5. When online, copy plays to the live site (safe to repeat):
   `LIVE_URL=https://... ADMIN_KEY=<live key> LOCAL_KEY=<laptop key> npm run sync`

## Content
`public/data/books.json` is the master list and `proverbs.json` holds the sametalu. Every entry starts as
`"verified": false`; a Telugu reader should check each one. `year` is `null` where we were not sure.
Run `npm test` after editing.

## Privacy
We store full name, age and answers. Full names show on the TV and leaderboard. Photos never leave the visitor's device.

## Book covers
The scans in `public/covers/` come from Telugu Wikipedia, the Internet Archive and online bookshops. Rights stay with the publishers.
Books with `"active": false` are retired from the game but kept so old answers still show their names.
`coverSource` in `books.json` links each file page. Set `REAL_COVERS = false` in `public/config.js` to use only drawn covers.

## Licence
GPL-3.0-or-later. Covers, logos, fonts and the QR library have their own terms: see [NOTICE.md](../NOTICE.md).
