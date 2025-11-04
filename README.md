# Ndirande-Explo

Minimal full-stack demo of the Ndirande-Explo website (HTML/CSS/JS front end, PHP back end, JSON data storage).

Features included:
- Sticky navigation with sections: Home, Markets, Services, Community, Business, Living-here, Contact, About
- Search bar that queries the backend
- Pages for Markets, Services, Business listings, Houses (living here), Lost & Found, Events, Radio info, Youth Spotlight, Hospital info
- Sample data stored in `data/*.json`
- Simple PHP API at `api.php` to read and create items
- Admin panel at `admin.php` (very simple; uses a local token in `data/admin.json`)

Colors:
- Primary: #0000FF
- Secondary: #1515B5  (NOTE: the original request included `#1515B54` which is not a standard 6-digit hex; this demo uses `#1515B5`.)

How to run locally (static HTML/CSS/JS)

This project now runs as a static site using only HTML, CSS and JavaScript. There is no PHP backend. Data is loaded from `data/*.json` and user-created entries (lost & found, bookings, admin additions) are stored in the browser's localStorage under keys prefixed with `ndri_`.

Options to serve the site locally:

- Using the VS Code Live Server extension (recommended for quick dev): open the project folder and "Open with Live Server".
- Using Python's simple HTTP server (if you have Python installed):

```powershell
# in the project root folder
python -m http.server 8000
# then open http://localhost:8000/index.html
```

- Or use any static file server; the site just needs to be served over HTTP to allow fetch() to load the JSON files.

Open `index.html` in your browser (via the static server). Example: `http://localhost:8000/index.html`.

Admin
- Admin panel: `admin.html`. This client-side admin compares the provided token with `data/admin.json` and writes new entries to localStorage (demo token is in `data/admin.json`).

Notes & security
- Because all writes are stored in localStorage, data will be specific to each browser/device. For production persistence, replace localStorage with a server-side API and database.
- The admin token check is client-side only and for demo purposes — it is not secure.
