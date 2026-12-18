# ABIGOLD – Abaya Store Website

A bilingual (Arabic / English) online store for abayas, hijabs (tarhas), khimars and accessories, with a password-protected admin panel. It runs on a small Node.js server with no external dependencies.

## Features

- **Looks page**: 10 complete outfits, each pairing an abaya with a scarf and accessories
- **Scarf wheel and scarf wall**: browse tarhas, khimars, shaylas, niqabs, bonnets and pins
- **Abaya rail**: every abaya in every colour
- Arabic by default, with an EN button to switch to English
- Shopping cart
- **Admin panel** (`/admin.html`): edit the catalogue, upload product photos and view carts
- Admin password stored as a salted scrypt hash, with HttpOnly session cookies

## Tech stack

Node.js (built-in `http` and `crypto` modules) · HTML · CSS · JavaScript · JSON file storage

## Run it

```bash
node server.js
```

Then open:
- Store: http://localhost:3002
- Admin: http://localhost:3002/admin.html (you create the admin password on first visit)

On Windows you can also double-click `Start-ABIGOLD.bat`.

## Data

- `data/catalog.json`: products, prices and images
- `data/admin.json`: the admin password hash, created on first run and not committed to git

Product photos come from Pexels (free licence). See `pexels-credits.txt`.
