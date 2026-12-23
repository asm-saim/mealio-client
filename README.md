# Mealio – Catering Service Management Platform (Client)

Mealio is an online catering marketplace. Customers discover and compare catering
packages, request bookings, track their events and pay securely after the service is
delivered. Catering businesses manage packages, menus, requests and revenue from their
own dashboard, and admins oversee the whole platform.

- **Live site:** <https://mealio-client.vercel.app>
- **Server repository:** <https://github.com/asm-saim/mealio-server>
- **Server (API) URL:** <https://mealio-server.vercel.app>

## Purpose
Booking catering normally means calling several caterers to compare menus, negotiate
prices and confirm dates. Mealio centralizes that: fixed per-person pricing, complete
menus, one booking flow, and payment only after the event is completed.

## Key features
**Customers**
- Browse packages with backend search, category and price filters, sorting and pagination
- Full menu on every package page, price calculated on the server (price per person × guests)
- Booking requests, cancel while pending, live progress timeline, notifications
- Pay the full amount after the event is completed (Stripe), with payment history and receipts
- Mealio Assistant: AI chatbot (Gemini) that recommends packages from live data

**Catering managers**
- Create, edit, hide and delete packages with their own menu items and image uploads
- Accept or reject booking requests (with date-conflict checks)
- Move events through Confirmed, Preparation, In Progress, Completed
- Revenue, payments and completed events awaiting payment; business profile

**Admins**
- Authorize managers, activate or deactivate accounts, change user roles
- Moderate packages, manage categories, review and cancel bookings, monitor all transactions
- Platform analytics built with MongoDB aggregation pipelines

**Platform**
- Better Auth (email and Google) with JWT verification and role-based access control
- Responsive design, loading, empty and error states, toasts, animations with Motion

## Tech stack
Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Motion, Better Auth, MongoDB, TanStack Query, Recharts.

## npm packages used
**Dependencies**
- @base-ui/react
- @hookform/resolvers
- @tanstack/react-query
- axios
- better-auth
- class-variance-authority
- clsx
- cn
- lucide-react
- mongodb
- motion
- next
- next-themes
- react
- react-dom
- react-hook-form
- recharts
- shadcn
- sonner
- tailwind-merge
- tw-animate-css
- zod

**Dev dependencies**
- @tailwindcss/turbopack
- @types/node
- @types/react
- @types/react-dom
- eslint
- eslint-config-next
- prettier
- prettier-plugin-tailwindcss
- tailwindcss
- tsx
- typescript

## Environment variables
Copy `.env.example` to `.env.local`. Names only, never commit real values.

| Name | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL of the Express API |
| `BETTER_AUTH_URL` | Public URL of this app |
| `BETTER_AUTH_SECRET` | Auth signing secret |
| `MONGODB_URI` | MongoDB connection string (Better Auth stores users here) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google sign-in |
| `NEXT_PUBLIC_IMGBB_KEY` | Image uploads |

## Getting started
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in the values
3. `npm run dev` and open http://localhost:3000

## Test payments
Payments run in Stripe **test mode**. Use card `4242 4242 4242 4242`, any future expiry and any CVC.
