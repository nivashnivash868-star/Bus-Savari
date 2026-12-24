# Bus Savari

Source export of version 2, commit `99c88b16170bff792a5bc9b04c7bf343508e951b`.

## Run on your computer

Install Node.js 24 LTS with npm. Extract the ZIP, open the **Bus-Savari** folder in VS Code, then choose **Terminal → New Terminal**. Run each line in order.

```sh
npm ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_small_the_phantom.sql
npm run dev
```

Open the localhost link printed in the terminal, usually http://localhost:5173. Leave the terminal running. The third line creates the local database tables once. For future sessions, use `npm run dev`. Press Ctrl+C to stop.

## Where to edit

| File | Contents |
| --- | --- |
| public/app.js | Coach selection, seat booking, checkout, e-tickets and menus |
| public/style.css | Desktop and mobile layouts |
| public/data.js | Routes, fares, seats, coaches and dates |
| public/scene.js | Interactive Three.js cabin and fallback views |
| public/features.js | Swipe sounds and customer-care email |
| public/live.js | GPS sharing, tracking code and passenger view |
| app/page.tsx and app/layout.tsx | App entry point, browser scripts and metadata |
| app/api/savari/route.ts | Session and server requests |
| app/chatgpt-auth.ts | Hosted sign-in and sign-out |
| lib/savari.mjs | Driver permissions, GPS updates and ticket storage |
| db/schema.ts and drizzle/ | D1 tables and migration |
| public/lib/ | Browser libraries, fonts and licenses |

## Using the features

- Choose a coach, select **Step inside**, then **Top view**. Select a green seat and complete a demo booking. Payments and inventory are simulated.
- Click the speaker button to toggle swipe sounds. Open Help to draft an email to customer care.
- Local development simulates sign-in with a test passenger account on localhost. On the hosted site, ChatGPT provides authentication. Only the configured owner can start driver sharing. The local passenger account cannot start sharing.
- On the hosted site, the owner can open **Track driver → Set up location sharing**, allow GPS and send the code privately to a signed-in test passenger. Keep the sharing tab open. Use **Stop sharing** to end the test.
- Run `node test.mjs` for the coach and seat checks and `node service-test.mjs` for the account and GPS checks. The service test uses a temporary in-memory database and sample readings.

## Publishing your own copy

The ZIP contains the application source, images, fonts, tests and database migration. It omits the hosted project ID, deployment credentials, saved tickets, location data, dependency folders and generated builds. The existing live site remains unchanged.

For another deployment, configure a new project with a D1 binding named `DB` and hosted ChatGPT sign-in. A different host needs its own trusted authentication integration. The API expects identity headers supplied by the hosting platform. Keep that API behind a trusted identity provider.

Your contact address appears in the email link, driver permission check and service tests. Review these values before sharing the source publicly. See FRAMEWORK.md for the underlying framework and runtime instructions.


## Client website concept

Travel and coach booking concept with interactive cabin and demo seat selection.

Portfolio demonstration for prospective customers, not a commissioned or operational commercial service. Branding and integrations can be customized subject to asset licenses.

[Designer portfolio](https://my-portfolio-fkmb.vercel.app/)
