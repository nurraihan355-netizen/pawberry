# pawberry

A pet adoption and pet boarding website, written in plain HTML, CSS and JavaScript.
No frameworks and no build step.

## How to open it

Open `index.html` in a browser. Some browsers limit saving data for pages opened straight
from a file, so running a small local server is the safest way:

```bash
python3 -m http.server 8000
```

Then go to http://localhost:8000

## Demo accounts

Every password is `password123`.

| Role | Email | Starts at |
|------|-------|-----------|
| Adopter | maya.rivera@email.com | my-pawberry.html |
| Shelter staff | sara@austinpaws.org | staff-dashboard.html |
| Admin | olivia@pawberry.com | admin-dashboard.html |

## Where the data lives

There is no server. All data is saved in your browser's `localStorage` under the key
`pawberryDatabase`. The starting data is in `js/data.js`. Changes stay in your browser only,
so other people will not see them.

To start fresh, sign in as admin, open **Settings → Demo data → Reset all demo data**.

## Folder layout

- `*.html` – one file per page
- `css/style.css` – every style for the whole site
- `js/data.js` – starting data, plus loading and saving
- `js/common.js` – shared helpers: icons, header, sidebars, dates, pop-up windows
- `js/<page-name>.js` – the code for one page
- `images/` – pet photos
