# STOP N SHOP — Full-stack e-commerce starter

A complete, separate frontend + backend project using Node.js, Express, HTML, CSS and JavaScript.

## Requirements
- Node.js 18 or newer
- npm

## Setup on Windows (PowerShell)

1. Extract the ZIP file.
2. Open the `stop-n-shop` folder in VS Code.
3. Open the VS Code terminal.
4. Install packages:

   ```powershell
   npm install
   ```

5. Copy `.env.example` to `.env`:

   ```powershell
   Copy-Item .env.example .env
   ```

6. Open `.env` and change:
   - `SESSION_SECRET` to a long random secret.
   - `ADMIN_EMAIL` to your preferred administrator email.
   - `ADMIN_PASSWORD` to a strong password.
   - `WHATSAPP_NUMBER` to your WhatsApp number in international format, digits only. Example: `2348012345678`.

7. Start the website:

   ```powershell
   npm run dev
   ```

8. Open http://localhost:3000

## Admin
Open http://localhost:3000/admin and sign in using the email/password configured in `.env`. The admin account is created automatically on first startup.

## Included features
- Customer registration, login and logout
- Product catalogue, search and category filtering
- Product detail page
- Cart saved in browser local storage
- Server-side order validation and stock reduction
- Checkout and order placement
- WhatsApp handoff after an order is placed
- Admin dashboard for products, stock, orders and customers
- Responsive layouts for desktop and mobile

## Important notes before public deployment
This project is a functional starter, not a finished audited production deployment.
- The JSON file database is suitable for local development and small demonstrations. For a real high-traffic store, migrate to PostgreSQL or another production database.
- The default Express session store is in-memory. Configure a persistent session store before deploying.
- Add HTTPS, rate limiting, CSRF protection, backups, input validation and proper monitoring before accepting public traffic.
- Configure the real WhatsApp number and business/store details.
- Product image URLs are sample remote images. Replace them with your own licensed product photos.
- No online card payment is connected. Customers arrange payment through WhatsApp.
- The default delivery fee and free-delivery threshold are sample store settings; change them to match your business.
