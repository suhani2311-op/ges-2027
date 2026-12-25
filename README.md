# GES 2027 website

Built with Vite, plain JavaScript and Three.js. Pages: Home, About, Speakers, Events, Competitions, Startups, Sponsors, Contact, Register, application forms and policies (as in the PRD).

## Run
    npm install
    npm run dev        (http://localhost:5173)
    npm run build

## Edit content
Everything lives in `src/data.js`: dates, deadlines, speakers, events, competitions, sponsors, FAQs, photo captions, contacts.
Anything in [square brackets] is a placeholder and appears on the site as "To be announced". Images taken from the GES brochure are in `public/img/`.
Add confirmed 2027 speakers to `SPEAKERS_2027`.

## Registrations (important)
Registrations, applications and enquiries go to a Google Sheet once it is connected: follow `google-sheet/SETUP.md` (about five steps).
Until `SHEET_URL` is set in `src/data.js`, the forms run in test mode and entries stay in the visitor's own browser.

## Where things are
- `src/data.js`: all content
- `src/scene.js`: the red tunnel behind every page and the globe on the first screen (Three.js); `src/globe-data.js` holds its land map
- `src/cube.js`: the photo puzzle cube in About
- `src/icons.js`: drawn emblems for competitions
- `src/fx.js`: intro, heading, counter, tilt and page change effects
- `src/pages.js`: page layouts and forms
- `src/style.css`: design tokens at the top, then components
- The last home page section is `touch()` in `src/pages.js`; the footer is in `index.html`

## Deploy
    git init && git add . && git commit -m "GES 2027 website"
    git branch -M main
    git remote add origin https://github.com/YOUR-USERNAME/ges-2027.git
    git push -u origin main
Then import the repo at vercel.com (Vite is detected automatically).
Replace YOUR-DOMAIN in `public/robots.txt` and `public/sitemap.xml` after you get your URL.
