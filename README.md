# গাওয়াঘর • GAWAGHOR — Pure Butter Landing Page & COD Store

A complete Next.js landing page, Cash on Delivery (COD) order system, WhatsApp ordering flow, and Admin Control Panel backed by SQLite for **GAWAGHOR (গাওয়াঘর)** Pure Butter in **500ml (Half Litre)** and **1 Litre** sealed plastic bottles.

---

## Key Features

- **Custom Brand Branding (No Image Dependencies):**
  - SVG Gawaghor Roof + Butter Drop Logo (`components/GawaghorLogo.tsx`)
  - Matching Browser Tab Favicon (`app/icon.svg`)
  - Custom 500ml & 1 Litre plastic bottle illustrations with the Gawaghor logo on the label (`components/BottleIllustration.tsx`)
- **Cash on Delivery (COD) Checkout:**
  - Bottle size selector (Half Litre / 1 Litre), quantity, delivery area (Inside / Outside Dhaka), and live total calculation
  - Automatic order code generation (e.g., `GW-4821`) & stock deduction
- **WhatsApp Integration (`+8801234567899`):**
  - Floating WhatsApp chat button, product WhatsApp quick-order buttons, and post-checkout pre-filled order message
- **SQLite Database (`lib/db.ts`):**
  - **Local PC (Node 24):** Automatically uses built-in `node:sqlite` and saves everything into `gawaghor.db`
  - **Vercel Production:** Connects to free **Turso** cloud SQLite so orders persist permanently
- **Admin Control Panel (`/admin`):**
  - Password-protected dashboard (`ADMIN_PASSWORD`)
  - View summary stats (Total Orders, Pending COD Orders, Delivered Revenue)
  - Update order status (`Pending` → `Confirmed` → `Shipped` → `Delivered` / `Cancelled`) or delete orders
  - Edit bottle prices, stock counts, and Inside/Outside Dhaka delivery charges live

---

## Project Folder Structure

```text
gawaghor/
├── app/
│   ├── admin/
│   │   └── page.tsx                  # Control Panel UI (/admin)
│   ├── api/
│   │   ├── admin/
│   │   │   ├── dashboard/route.ts    # Fetch orders/products & update prices/fees
│   │   │   ├── login/route.ts        # Admin login & logout cookies
│   │   │   └── orders/[id]/route.ts  # Update order status or delete order
│   │   ├── orders/route.ts           # Save new COD order to SQLite
│   │   └── products/route.ts         # Fetch active bottles & delivery fees
│   ├── icon.svg                      # Browser tab favicon (Gawaghor logo)
│   └── page.tsx                      # Main Butter Landing Page
├── components/
│   ├── BottleIllustration.tsx        # 500ml & 1L plastic bottle SVG illustrations
│   └── GawaghorLogo.tsx              # Header SVG logo
├── lib/
│   ├── auth.ts                       # Admin cookie session & password check
│   └── db.ts                         # Dual SQLite driver (node:sqlite local / Turso cloud)
├── next.config.ts                    # Next.js config (devIndicators: false)
└── package.json
```

---

## 1. Running Locally on Your Computer

### Requirements

- **Node.js v22.5+ or v24+** (tested on `v24.19.0`)

### Start the Local Server

Open Command Prompt inside the `gawaghor` folder and run:

```cmd
npm install
npm run dev
```

Open your browser:

- **Store / Landing Page:** `http://localhost:3000`
- **Control Panel:** `http://localhost:3000/admin`
- **Default Local Admin Password:** `gawaghor123`

> A local SQLite database file named `gawaghor.db` is created automatically on your computer the first time you load the site or place an order.

To stop the local server, press `Ctrl + C` in Command Prompt.

---

## 2. Database Setup for Live Deployment (Turso Free SQLite)

Vercel free hosting does not keep local `.db` files between deployments. Use **Turso** (100% SQLite-compatible cloud database, free tier):

1. Sign up at **[turso.tech](https://turso.tech)** using your GitHub account.
2. Click **Create Database** → name it `gawaghor` → pick the closest region (e.g., Singapore/India).
3. Click **Create Token** (or **Generate Token**) and save:
   - **Database URL** (`libsql://...turso.io`)
   - **Auth Token** (`eyJ...`)

Tables (`products`, `orders`, `settings`) and default 500ml / 1L products are created automatically on first request.

---

## 3. Pushing Changes to GitHub

First-time setup:

```cmd
git init
git add .
git commit -m "Initial Gawaghor butter store"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/gawaghor.git
git push -u origin main
```

Whenever you edit code later:

```cmd
git add .
git commit -m "Describe your change"
git push
```

> **Tip:** Make sure `gawaghor.db` is listed in `.gitignore` so local test orders are not pushed to GitHub.

---

## 4. Deploying on Vercel (Free Subdomain)

1. Go to **[vercel.com](https://vercel.com)** and log in with GitHub.
2. Click **Add New... → Project** and import your `gawaghor` repository.
3. Open **Environment Variables** and add these **3 variables**:

| Variable Name          | Value                                      |
| ---------------------- | ------------------------------------------ |
| `TURSO_DATABASE_URL` | Your Turso Database URL (`libsql://...`) |
| `TURSO_AUTH_TOKEN`   | Your Turso Auth Token                      |
| `ADMIN_PASSWORD`     | Your private Control Panel password        |

4. Click **Deploy**.
5. Your site will be live at `https://your-project-name.vercel.app` and your Control Panel at `https://your-project-name.vercel.app/admin`.

Every time you `git push` to GitHub, Vercel automatically rebuilds and updates your live site.

---

## 5. How to Customize Later

### Change Prices, Stock, or Delivery Fees

Log into `/admin`, edit the numbers, and click **Save** or **Update Delivery Fees**. No code changes needed.

### Change the WhatsApp Number

1. Open `app/page.tsx` and update line:
   ```ts
   const WHATSAPP_NUMBER = "8801234567899";
   ```
2. Also update the displayed phone text (`+880 1234-567899`) in `app/page.tsx` and default number in `lib/db.ts`.

### Replace SVG Bottle Art with Real Bottle Photos (Optional)

1. Put `bottle-500ml.jpg` and `bottle-1l.jpg` inside the `public/` folder.
2. In `app/page.tsx`, replace `<BottleIllustration ... />` with `<img src="/bottle-500ml.jpg" ... />` and `<img src="/bottle-1l.jpg" ... />`.

---

## 6. Important Notes & Troubleshooting

- **Next.js 16 `cacheComponents` Rule:** Do **not** add `export const dynamic = "force-dynamic"` to API routes (`app/api/**`), as Next.js 16 builds fail if it is present. API routes already use `Cache-Control: no-store`.
- **Browser Tab Icon Not Updating:** Delete `app/favicon.ico` if present, keep `app/icon.svg`, and hard refresh with `Ctrl + Shift + R`.
- **Can't Log into `/admin` on Vercel:** Double-check `ADMIN_PASSWORD` in Vercel → **Project Settings → Environment Variables**, then redeploy once.
- **Orders Not Saving on Vercel:** Verify both `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` are set in Vercel Environment Variables and redeploy.
