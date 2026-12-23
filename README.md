<h1>
  <img src="./public/logo.png" alt="Mealio logo" width="44" align="absmiddle" />
  Mealio
</h1>

**An online catering marketplace.** Caterers publish fixed-price packages with complete menus, customers request a booking and follow every step of the event, and pay only after the catering has been delivered.

<br clear="left" />

[![Next.js](https://img.shields.io/badge/Next.js-App_Router-000000?logo=nextdotjs)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-UI-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Better Auth](https://img.shields.io/badge/Better_Auth-000000?logo=betterauth&logoColor=white)](https://www.better-auth.com)
[![Stripe](https://img.shields.io/badge/Stripe-Checkout-635BFF?logo=stripe&logoColor=white)](https://stripe.com)
[![Gemini](https://img.shields.io/badge/Gemini-AI_Assistant-8E75B2?logo=googlegemini&logoColor=white)](https://ai.google.dev)
[![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel)](https://vercel.com)

---

## Live Site

| Resource | URL |
|---|---|
| **Live Site** | [mealio-v1.vercel.app](https://mealio-client.vercel.app/) |
| **API (Server)** | [mealio-server.vercel.app](https://mealio-server.vercel.app/api/health) |
| **Server Repository** | [github.com/asm-saim/mealio-server](https://github.com/your-username/mealio-server) |
| **Client Repository** | [github.com/asm-saim/mealio-client](https://github.com/your-username/mealio-client) |

---

## Test Credentials

| Role | Email | Password |
|---|---|---|
| **Admin** (manages users, packages, categories, bookings, sees all payments) | `your-admin@email.com` | `your-admin-password` |
| **Catering Manager** (lists packages, handles booking requests and events) | `rahim.manager@example.com` | `your-manager-password` |
| **Customer** (books catering, pays after the event) | `test.customer@example.com` | `Test@12345` |

A second manager, `nusrat.manager@example.com`, uses the same manager password.

**Stripe test card:** `4242 4242 4242 4242`, any future expiry date, any CVC. Payments run in Stripe **test mode**, so no real money moves.

### Try the full flow in two minutes

1. Sign in as the **customer**, open a package and click **Book This Package**. Send the request (no payment yet).
2. In a private window, sign in as the **manager**. Open **Booking Requests**, accept it, then open **Confirmed Events** and move it through **Preparation**, **In Progress** and **Completed**.
3. Back as the customer, open **My Bookings**. **Pay now** has appeared. Pay with the test card.
4. Check the **Payments** pages, the notifications bell and the dashboards (revenue and charts update). Sign in as the **admin** to see the same payment under **Transactions**.

---

## Overview

Mealio is a full-stack web application that replaces the phone calls and chat threads normally needed to book catering for weddings, birthdays, corporate meetings, outdoor events and family gatherings. Customers compare packages with fixed per-person prices and complete menus, send a booking request, and follow it to a finished event. Catering businesses manage their packages, requests, events and revenue from their own dashboard, and admins oversee the whole platform.

A booking moves through a strictly enforced pipeline (`pending → confirmed → preparation → in progress → completed`), and payment becomes possible only after the caterer marks the event as completed. Every rule is enforced on the server, not just in the interface, and the total is always calculated by the server as `price per person × guests`.

---

## Features

### Home Page & Package Discovery
- **Dynamic Home Page:** An auto-changing image hero that sits behind a transparent navbar, featured packages loaded from MongoDB (with loading, empty and error states), a four-step "How Mealio Works" section, category cards with live package counts, animated platform statistics, customer testimonials and a call to action for catering partners.
- **Explore & Search:** Browse packages in an equal-height card grid with debounced search, category chips, a price range filter, sorting (newest, price low to high, price high to low) and pagination. Filtering, sorting and pagination all run in the backend through MongoDB queries. Every filter lives in the URL, so results survive a reload and can be shared.
- **Package Details:** Image gallery, complete menu grouped by food category (appetizer, main course, side, dessert, beverage), additional information, caterer profile and a live cost estimate based on the guest count.

### Package Management
- **Package CRUD:** Managers create, edit, hide and delete their own packages. Menu items are created inside the package form (add, edit and remove items dynamically), with no separate menu page.
- **Image Upload:** Package, gallery (up to 6), menu item and profile images are uploaded through ImgBB, with type and size checks and previews.
- **Safe Deletion:** Deleting a package is a soft delete, and a package with active bookings cannot be deleted. Bookings keep their own copy of the package details, so booking history never changes.
- **Visibility:** Managers can publish or hide a package at any time. Packages of a deactivated caterer disappear from the site automatically and return when the account is reactivated.

### Booking & Event Pipeline
- **Booking Request:** Event type, date, location, guest count, contact number and special requirements. The date must be tomorrow or later (Bangladesh time) and within two years, and the guest count must meet the package minimum.
- **Server-Side Totals:** The total is calculated on the server from the saved price and guest count. Prices and totals sent from the browser are ignored.
- **Package Snapshot:** Each booking stores a copy of the package name, price and menu, so later edits or deletions never change an existing booking.
- **Accept or Reject:** Managers accept or reject requests. Accepting checks the date for conflicts with the manager's other active events, and a rejection can include a reason shown to the customer.
- **Event Workflow:** `confirmed → preparation → in progress → completed`, one step at a time, with a confirmation dialog for each step. Steps cannot be skipped or reversed.
- **Cancel & Timeline:** Customers can cancel while a request is pending. A progress timeline shows every status change with its time.
- **Notifications:** A bell with an unread badge and toasts for new requests, accepted or rejected bookings, progress updates and payments. Booking pages refresh on their own every 30 seconds.

### Payments
- **Pay After Service:** The customer pays the full amount once, only after the booking is `completed`. There are no quotations, advances or partial payments.
- **Stripe Checkout:** The amount comes from the booking saved in the database, never from the browser. Every payment gets a unique transaction ID (`TXN-...`).
- **Server-Side Verification:** A payment is marked paid only after the server verifies the amount, currency and transaction ID with Stripe. Both the signed `checkout.session.completed` webhook and the success page use the same idempotent verification, so refreshing or retried webhooks never record a payment twice.
- **Duplicate Protection:** The database allows only one pending and one paid transaction per booking. A second successful payment, if it ever happened, is refunded automatically.
- **Statuses:** Pending, Paid, Failed and Refunded. Completed bookings that are still unpaid show as **Awaiting Payment**. Refunds made in Stripe update the booking automatically.
- **History & Receipts:** Customers see their payment history and receipts. Managers see revenue received, successful transactions, pending payments and the completed events awaiting payment. Admins monitor every transaction.

### Mealio Assistant (AI)
- **Gemini-Powered Chat:** A floating chat widget that suggests packages from what the customer describes (event type, guests, budget, food preferences), explains menus and prices, and answers booking and payment questions.
- **Grounded in Live Data:** The server gives the model the currently bookable packages. When the customer states a guest count and a budget, the server does the arithmetic itself, so recommendations respect both the budget and each package's minimum guests.
- **No Invented Prices:** Links to unknown packages are removed from the answer, and the package cards below each answer are built from the database.
- **Safe by Design:** The Gemini API key stays on the server, the endpoint is rate limited, the conversation can't change the assistant's rules, and errors show a friendly message with a retry button.

### Dashboards & Analytics
- **Customer:** Overview with total bookings, pending requests, confirmed bookings, completed events, total amount paid and awaiting payment, a monthly spending chart, a booking status chart and recent bookings. Explore Packages, My Bookings with details, Payments and Profile.
- **Catering Manager:** Overview with packages, booking requests, confirmed bookings, completed events, total revenue and events awaiting payment, plus a Payment & Revenue Overview, a monthly revenue chart, a status chart and the most popular packages. Manage Packages, Booking Requests, Confirmed Events, Payments & Revenue, and a business profile.
- **Admin:** Platform overview (customers, managers, packages, bookings, completed events, revenue) with monthly revenue, status distribution, bookings per manager, popular packages and completed bookings awaiting payment. Manage catering managers (authorize by email, activate or deactivate, view their packages and bookings), customers (search, change roles), packages (search, filter, edit, hide, feature, remove), categories (full CRUD with images), all bookings (search by customer, filter by caterer, event date, payment and booking status, flag or cancel suspicious bookings) and all transactions.
- **Aggregation Pipelines:** Every dashboard number is computed in MongoDB with aggregation pipelines. The frontend only draws the results.
- **Profile:** Update name, phone and photo. Managers also edit their business name, description, contact number, address and image.

### Security & Authorization
- **Authentication:** Email and password registration and Google sign-in through Better Auth with its MongoDB adapter. Forms are validated on the frontend and the backend, with inline error messages and password rules.
- **Role Safety:** New accounts are always customers. Users cannot choose or change their own role. Catering managers are authorized by an admin, and admin accounts are created only by a seed script.
- **JWT Verification:** The client issues a short-lived signed JWT and the Express API verifies it against the client's public JWKS endpoint. The API reloads the user's role and status from MongoDB on every request, so role changes and deactivations apply immediately.
- **Role-Based Access Control:** Separate customer, manager and admin permissions on both the pages and the API. Ownership checks prevent one user from reading or changing another user's data, and a resource you don't own looks like it doesn't exist (404).
- **Protected Routes:** Every dashboard layout checks the session and role on the server, so reloading a private page never sends a signed-in user to the login page. Logged-out visitors are redirected to login and returned afterwards, and redirects only accept internal paths.
- **Admin Safeguards:** Admins cannot change or deactivate their own account, the last active admin cannot be demoted, and a user with active or unpaid bookings cannot be moved to another role.
- **Abuse Protection:** Rate limits on the assistant and contact endpoints, a honeypot on the contact form, and all secrets kept in environment variables.

### User Experience & Interface
- **Brand Design:** A coral (`#ff6041`) and navy (`#043148`) palette on warm cream, Fraunces headings and DM Sans body text, consistent buttons, cards and spacing.
- **Motion:** Page and section animations with Motion, a rotating hero badge, animated counters and smooth hover feedback.
- **Responsive Design:** Optimized for mobile, tablet and desktop. Dashboard tables scroll sideways on small screens and the sidebar becomes a slide-in menu.
- **Loading States:** Skeleton loaders and spinners on every data view, form and payment step.
- **Feedback:** Sonner toasts for every action, confirmation dialogs for delete, cancel, reject and role changes, and contextual empty states.
- **Error Handling:** Custom 404, 403 and 500 pages, retry buttons on failed requests and friendly messages for network errors.
- **Accessibility:** Labelled form fields, keyboard-friendly dialogs and menus, hidden table alternatives for charts, and status information that never relies on color alone.
- **Newsletter & Footer:** A professional footer with quick links, contact details, social links (including the X logo) and a newsletter signup (UI only).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript |
| UI | Tailwind CSS 4, shadcn/ui (Base UI), Lucide icons, Motion |
| Data & Forms | TanStack Query, Axios, React Hook Form, Zod |
| Charts & Feedback | Recharts, Sonner toasts, confirmation dialogs |
| Authentication | Better Auth, MongoDB adapter, Google OAuth, JWT plugin (`jose` on the server) |
| Backend | Express 5 (separate repository) |
| Database | MongoDB Atlas |
| Payments | Stripe Checkout and webhooks (test mode) |
| AI | Google Gemini API (`@google/genai`) |
| Image uploads | ImgBB API |
| Hosting | Vercel |

---

## Routes

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Hero, featured packages, categories, how it works |
| `/packages` | Public | Search, filter, sort and paginate packages |
| `/packages/[id]` | Public | Package details, menu and booking estimate |
| `/about`, `/contact` | Public | About Mealio, contact form |
| `/login`, `/register` | Public | Authentication |
| `/book/[packageId]` | Customer | Booking request form |
| `/payment/success`, `/payment/cancel` | Customer | Stripe return pages |
| `/dashboard` | Private | Redirects to your role dashboard |
| `/dashboard/customer` | Customer | Overview and charts |
| `/dashboard/customer/packages` | Customer | Explore packages |
| `/dashboard/customer/bookings`, `/[id]` | Customer | Your bookings, details, cancel, pay |
| `/dashboard/customer/payments` | Customer | Payment history |
| `/dashboard/customer/profile` | Customer | Update your profile |
| `/dashboard/manager` | Manager | Overview, revenue and charts |
| `/dashboard/manager/packages`, `/new`, `/[id]/edit` | Manager | Create, edit, hide and delete packages |
| `/dashboard/manager/bookings`, `/[id]` | Manager | Booking requests, accept or reject |
| `/dashboard/manager/events` | Manager | Confirmed events and progress |
| `/dashboard/manager/payments` | Manager | Revenue and transactions |
| `/dashboard/manager/profile` | Manager | Personal and business profile |
| `/dashboard/admin` | Admin | Platform overview with charts |
| `/dashboard/admin/managers`, `/[id]` | Admin | Authorize and manage caterers |
| `/dashboard/admin/customers` | Admin | Search users, change roles |
| `/dashboard/admin/packages`, `/[id]/edit` | Admin | Moderate, feature, edit, remove |
| `/dashboard/admin/categories` | Admin | Category CRUD |
| `/dashboard/admin/bookings`, `/[id]` | Admin | All bookings, flag or cancel |
| `/dashboard/admin/transactions` | Admin | All payments and revenue |
| `/dashboard/admin/profile` | Admin | Admin profile |
| `/unauthorized` | Public | Access denied page |

---

## Data Design

Mealio uses seven MongoDB collections for its own data: `categories`, `packages`, `bookings`, `transactions`, `reviews`, `notifications` and `contacts`. Better Auth adds its own `user`, `session`, `account`, `verification` and `jwks` collections, and the `user` collection is extended with `role`, `isActive`, `phone` and the caterer's business fields.

| Collection | Written by | Purpose |
|---|---|---|
| `user` | Better Auth sign-up, profile updates, admin | Every account, its role, status and profile |
| `categories` | Admin | Catering categories with image and description |
| `packages` | Manager (create, edit); admin (moderation) | Packages with their embedded menu items |
| `bookings` | Customer (request); manager (status); admin (flag, cancel); Stripe (payment status) | Every booking, its status history and a package snapshot |
| `transactions` | Server, after Stripe verification | One record per payment attempt |
| `notifications` | Server | Per-user alerts shown in the bell |
| `reviews` | Seed data | Testimonials shown on the home page |
| `contacts` | Contact form | Messages sent from the contact page |

```
user._id ───────► packages.managerId
user._id ───────► bookings.customerId / bookings.managerId
user._id ───────► transactions.customerId / transactions.managerId
user._id ───────► notifications.userId
categories._id ─► packages.categoryId
packages._id ───► bookings.packageId   (bookings also keep their own packageSnapshot)
bookings._id ───► transactions.bookingId   (at most one paid transaction per booking)
```

### Booking status rules

| Current status | Next status | Who can change it | Extra rule |
|---|---|---|---|
| `pending` | `confirmed` | Manager who owns the booking | Date must not be in the past, and no other active event on that date |
| `pending` | `rejected` | Manager who owns the booking | Optional reason. Final state |
| `pending` | `cancelled` | Customer who owns the booking | Final state |
| `confirmed` | `preparation` | Manager who owns the booking | none |
| `preparation` | `in_progress` | Manager who owns the booking | none |
| `in_progress` | `completed` | Manager who owns the booking | Unlocks payment |
| any active status | `cancelled` | Admin | Reason required. Customer and caterer are notified |
| `completed` and unpaid | paid | Stripe, after verification | Only once per booking |

Any other change, such as `pending` to `completed`, is rejected by the API. Payment status moves through `unpaid → pending → paid`, with `failed` and `refunded` handled automatically from Stripe events.

### Business rules

- Only customers can book. The event date must be tomorrow or later (Bangladesh time) and within two years, and the guest count must meet the package minimum.
- The booking total is calculated by the server from the saved price. A single booking can be paid online up to 999,999 BDT, which is Stripe's per-charge limit, so larger bookings are refused at request time.
- A customer cannot have two active bookings for the same package on the same date.
- Payment is possible only for `completed` bookings that are unpaid, and only for the customer who owns the booking.
- Managers cannot mark a booking as paid. Payment status changes only after the server verifies the payment with Stripe.
- A package with active bookings cannot be deleted, and a category that still has packages cannot be deleted.
- A deactivated caterer's packages are hidden from customers, but their existing bookings are left untouched.

---

## npm Packages Used

### Client (`mealio-client`)

| Package | Purpose |
|---|---|
| `next`, `react`, `react-dom` | Framework and UI library |
| `better-auth` | Authentication (email and password, Google, JWT plugin) |
| `mongodb` | MongoDB driver for the Better Auth adapter |
| `tailwindcss`, `@tailwindcss/postcss`, `tw-animate-css` | Styling and animation utilities |
| `shadcn`, `@base-ui/react`, `class-variance-authority`, `clsx`, `tailwind-merge` | Component primitives and class helpers |
| `lucide-react` | Icons |
| `react-hook-form`, `@hookform/resolvers`, `zod` | Forms and validation |
| `@tanstack/react-query`, `axios` | Data fetching, caching and the authenticated API client |
| `recharts` | Dashboard charts |
| `motion` | Animations |
| `sonner` | Toast notifications |
| `typescript`, `eslint`, `eslint-config-next`, `prettier`, `prettier-plugin-tailwindcss`, `tsx` | Tooling and seed scripts (dev) |

### Server (`mealio-server`)

| Package | Purpose |
|---|---|
| `express` | HTTP server and routing |
| `mongodb` | Database driver and aggregation pipelines |
| `jose` | JWT verification against the client's JWKS |
| `zod` | Request validation |
| `stripe` | Checkout sessions, payment verification and webhook signatures |
| `@google/genai` | Gemini API for the Mealio Assistant |
| `cors` | Environment-based allowed origins |
| `helmet` | Security headers |
| `morgan` | Request logging |
| `express-rate-limit` | Rate limiting for the assistant and contact form |
| `dotenv` | Environment variables |
| `typescript`, `tsx`, `@types/*` | Tooling (dev) |

---

## Local Setup

### Prerequisites

- Node.js **20.9 or newer** and npm
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (allow your IP in Network Access)
- A [Stripe](https://stripe.com) account in test mode, plus the [Stripe CLI](https://docs.stripe.com/stripe-cli) for local webhooks
- A free [ImgBB API key](https://api.imgbb.com)
- A free [Gemini API key](https://aistudio.google.com/app/apikey) from Google AI Studio
- A Google OAuth client ([Google Cloud Console](https://console.cloud.google.com/apis/credentials)), needed only for Google sign-in

### 1. Start the client

The client runs Better Auth, so it creates the accounts. Start with it.

```bash
git clone https://github.com/asm-saim/mealio-client.git
cd mealio-client
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=a-long-random-string          # openssl rand -base64 32
MONGODB_URI=mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/mealio?retryWrites=true&w=majority

GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
NEXT_PUBLIC_IMGBB_KEY=your-imgbb-key

# Used only by the seed scripts
ADMIN_NAME=Mealio Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=ChooseAStrongPassword1
MANAGER_PASSWORD=ChooseAStrongPassword2
```

In Google Cloud Console, add `http://localhost:3000` as an authorized JavaScript origin and `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI. Then create the accounts and start the app:

```bash
npm run seed:admin       # creates the admin account
npm run seed:managers    # creates two demo catering managers
npm run dev              # http://localhost:3000
```

Use the **same** `MONGODB_URI` in both repositories, including the database name (`/mealio`).

### 2. Start the server

```bash
git clone https://github.com/asm-saim/mealio-server.git
cd mealio-server
npm install
```

Create a `.env` file:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
MONGODB_URI=mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/mealio?retryWrites=true&w=majority

# Must match the client
AUTH_ISSUER=http://localhost:3000
AUTH_JWKS_URL=http://localhost:3000/api/auth/jwks

STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
PAYMENT_CURRENCY=bdt
BDT_PER_USD=122

GEMINI_API_KEY=your-gemini-key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Create the indexes, seed the categories and packages (the managers from step 1 must exist), and run it. Keep the client running, because the server reads its public keys to verify tokens:

```bash
npm run db:indexes       # creates the database indexes (once)
npm run db:seed          # 5 categories, 12 packages and sample testimonials
npm run dev              # http://localhost:5000
```

Optional, for charts with history on the dashboards:

```bash
npm run db:demo          # about 48 demo bookings and payments over six months
npm run db:demo:clear    # removes the demo data again
```

To receive Stripe webhooks locally, run this in a third terminal and copy the printed `whsec_...` value into `STRIPE_WEBHOOK_SECRET`:

```bash
stripe listen --forward-to http://127.0.0.1:5000/api/payments/webhook
```

### Scripts

| Repository | Script | What it does |
|---|---|---|
| Client | `npm run dev`, `build`, `start`, `lint` | Run, build and check the Next.js app |
| Client | `npm run seed:admin`, `seed:managers` | Create the admin and demo manager accounts |
| Server | `npm run dev`, `build`, `lint` | Run, compile and type-check the API |
| Server | `npm run db:indexes`, `db:seed` | Create indexes, add categories and packages |
| Server | `npm run db:demo`, `db:demo:clear` | Add or remove demo bookings and payments |

---

## How It Fits Together

```
Browser ──► Next.js client (Vercel) ──► Express API (Vercel) ──► MongoDB Atlas
              │  Better Auth sessions        │  verifies the JWT (JWKS)
              │  issues a short-lived JWT    │  role + ownership checks
              │                              ├─ Stripe Checkout + signed webhook
              │                              └─ Gemini API (key stays here)
              └─ ImgBB image uploads
```


---

## Application Architecture

The project is split into two applications:

```text
Mealio
│
├── mealio-client                    # Next.js app (this repository)
│   ├── src
│   │   ├── app
│   │   │   ├── (public)             # Home, packages, details, about, contact, booking, payment pages
│   │   │   ├── (auth)               # Login and register
│   │   │   ├── dashboard            # customer, manager and admin dashboards
│   │   │   └── api/auth             # Better Auth handler
│   │   ├── components               # admin, ai, analytics, auth, booking, contact, dashboard,
│   │   │                            # home, layout, packages, payments, profile, shared, ui
│   │   ├── constants                # Routes, statuses, hero slides
│   │   ├── hooks                    # useCurrentUser, useLogout, useNotifications, useDebounce
│   │   ├── lib                      # Auth config, API client, session guards, validations
│   │   ├── services                 # API calls grouped by feature
│   │   └── types                    # Shared TypeScript types
│   ├── scripts                      # seed-admin.ts, seed-managers.ts
│   ├── public                       # Logo and hero images
│   └── README.md
│
└── mealio-server                    # Express REST API
    ├── src
    │   ├── config                   # Environment, database, JWKS, Stripe, Gemini, payment settings
    │   ├── middlewares              # verifyJWT, requireRole, validate, errorHandler, rateLimit
    │   ├── modules                  # admin, ai, analytics, bookings, categories, contact,
    │   │                            # me, notifications, packages, payments, reviews, stats
    │   ├── scripts                  # createIndexes, seed, seedDemo
    │   ├── types                    # Models and Express typings
    │   └── utils                    # Errors, validation helpers, dates, ownership, pagination
    └── README.md
```

---

## Deployment

Both applications are deployed on Vercel as two separate projects.

- **Server:** Vercel detects the Express app automatically. Set `CLIENT_URL`, `MONGODB_URI`, `AUTH_ISSUER`, `AUTH_JWKS_URL`, the Stripe and Gemini keys, and the payment settings.
- **Client:** Set `NEXT_PUBLIC_API_URL`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `MONGODB_URI`, the Google OAuth keys and the ImgBB key. `NEXT_PUBLIC_*` values are inlined at build time, so redeploy after changing them.
- **Google sign-in:** Add the live URL as an authorized origin and `https://<client-domain>/api/auth/callback/google` as a redirect URI.
- **Stripe:** Add a webhook endpoint at `https://<server-domain>/api/payments/webhook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired` and `charge.refunded`, and use its signing secret as `STRIPE_WEBHOOK_SECRET`.
- **Database:** Allow Vercel's addresses in MongoDB Atlas Network Access.

---

## Future Improvements

Potential enhancements include:

- Customer reviews and ratings after a completed event, shown on package pages.
- Email notifications for booking updates and payments.
- Wishlist for saving favorite packages.
- Event calendar for caterers with upcoming confirmed events.
- PDF invoice download for paid bookings.
- Real-time notifications and in-app chat between customer and caterer.
- Streaming responses and saved conversations for the Mealio Assistant.

---

## Author

Built by **A S M Saim**