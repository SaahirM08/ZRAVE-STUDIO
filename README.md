# ZRAVE STUDIO (core build)
Needs Python 3.10+ and Node 20+. Run each service in its own terminal.

Backend (port 5000):
    cd backend
    python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    python create_admin.py
    python app.py
Customer site (5173):  cd customer-website && npm install && npm run dev
Admin panel (5174):    cd admin-panel && npm install && npm run dev
Production: `npm run build` in each app; see nginx/site.conf. Run the backend with a WSGI server, one worker,
with SECRET_KEY and PRODUCTION=1 set, behind HTTPS. `.env.example` lists variables; they are not auto-loaded.
Database: SQLite in backend/data, created on start. Back up that folder.
Tests: cd backend && python -m unittest discover -s tests -t .

API: GET /api/site; POST /api/enquiries, /api/orders (refused), /api/login, /api/logout;
admin: POST category, product, purchasing, enquiry/<id>; PUT product/<id>; DELETE product|category/<id>; GET enquiries, export (all under /api/admin/).

## Not done
Tailwind, Axios, SQLAlchemy, migrations, lockfiles, verified React builds, cart, checkout, payments, orders, sales reports,
media library, account settings, content editing, multiple images, SKU/slug/publish fields, pagination, audit log, frontend tests, full docs.
