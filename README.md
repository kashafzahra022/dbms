# Bahria Table

## University Cafeteria Pre-Order Application

Bahria Table is a full-stack cafeteria pre-order web application for Bahria University Karachi Campus. It gives students, faculty, cooks, and cafeteria administrators one place to browse available dishes, place orders, manage kitchen inventory, and follow order progress from the kitchen to pickup or delivery.

The application uses React and TypeScript for the user interface, Express and Node.js for the API, Tailwind CSS for styling, and a JSON-backed data layer for local development.

## Features & Capabilities

- **Account authentication**: Sign up with an enrollment or staff number, sign in securely, and access features according to the account role.
- **Menu browsing**: Search dishes, filter by category, view prices and availability, and see remaining stock.
- **Pre-ordering**: Add dishes to a personal cart, choose pickup, dining, or eligible campus delivery, and submit an order before arriving.
- **Faculty priority ordering**: Faculty orders use a priority kitchen lane with an approximately six-minute preparation target.
- **Order tracking**: Follow order status through placement, confirmation, preparation, readiness, pickup, delivery, or cancellation.
- **Live kitchen queue**: Cooks and managers can view active tickets, prioritize faculty orders, and advance orders through preparation stages.
- **Menu and stock management**: Authorized staff can add, edit, remove, and update menu items, prices, availability, and stock quantities.
- **Stock-aware checkout**: Orders validate available portions and restore stock when an order is cancelled.
- **Payment options**: Support for cash and configured online transfer instructions for cafeteria payments.
- **Role-based access control**: Permissions are enforced in the interface and protected API routes.
- **Responsive branded interface**: The application uses the Bahria University Cafeteria logo, navy and gold branding, and responsive layouts for desktop and mobile screens.

## Who Can Do What?

### Students / Users

- Sign up using an enrollment number.
- Sign in and manage their authenticated session.
- Browse, search, and filter the cafeteria menu.
- Add available dishes to a cart and place pre-orders.
- Choose counter pickup or cafeteria dining.
- View their order history and track live order status.
- Cancel eligible orders according to the application workflow.

### Faculty

Faculty members have the standard student ordering capabilities plus:

- Automatic Faculty Priority ordering for expedited kitchen preparation.
- Priority placement in the live kitchen queue.
- Campus desk or department-room delivery where enabled.

### Cooks / Cafeteria Managers

Cooks and cafeteria managers can access the operational kitchen tools to:

- Create, edit, and remove menu items.
- Update item prices, descriptions, categories, availability, and stock levels.
- Apply quick stock adjustments while preparing service.
- Monitor low-stock and out-of-stock items.
- View active kitchen tickets.
- Advance orders through confirmation, preparation, ready, pickup, and delivery stages.

### Admins

Administrators have the broadest management access available in the application:

- Access menu and inventory management views.
- Monitor and manage kitchen queues and active orders.
- Review order activity and operational status.
- Oversee the system's configured cafeteria workflows and management views.

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Lucide React
- **Backend**: Node.js, Express, TypeScript
- **Data**: JSON-backed local database in `data/db.json`
- **Production data**: MongoDB via the official MongoDB Node.js driver
- **Authentication**: Bearer-token authentication with server-side role checks
- **Build tooling**: Vite for the frontend and esbuild for the bundled server

## Project Structure

```text
├── data/
│   └── db.json                 # Local application data
├── public/
│   └── assets/
│       └── bahria-cafeteria-logo.png
├── server.ts                   # Express and Vite server entry point
├── server/
│   ├── config/                 # Service tiers, payment accounts, and constants
│   ├── controllers/            # Authentication, menu, and order logic
│   ├── db/                     # JSON database access
│   ├── middleware/             # Authentication and authorization middleware
│   └── routes/                 # API route definitions
└── src/
    ├── components/             # Shared UI components and brand mark
    ├── context/                # Authentication state and permissions
    ├── pages/                  # Auth, menu, cart, orders, and kitchen views
    ├── services/               # Typed frontend API client
    ├── types/                  # Shared TypeScript types
    ├── App.tsx                 # Application shell and navigation
    └── index.css               # Global typography and theme styles
```

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm
- A MongoDB Atlas cluster or MongoDB server for persistent production data

### Install Dependencies

```bash
npm install
```

### Configure MongoDB for Railway

The production app uses MongoDB Atlas to store users, menu items, stock, and orders.

1. Create a MongoDB Atlas database user.
2. In Atlas, open **Network Access** and add `0.0.0.0/0` using **Allow Access from Anywhere**. This allows Railway to connect.
3. Copy your MongoDB connection string from **Connect > Drivers**.
4. In Railway, open your service's **Variables** tab and add these exact keys:

```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=bahria_table
FRONTEND_URL=https://YOUR-RAILWAY-APP.up.railway.app
```

Replace `USERNAME`, `PASSWORD`, `CLUSTER`, and `YOUR-RAILWAY-APP` with your real values. Do not include `<` or `>` around the password. If the password contains special characters such as `@`, `#`, `/`, `:` or `%`, URL-encode them.

Without `MONGODB_URI`, local development uses the JSON file at `data/db.json` instead.

### Start Development

```bash
npm run dev
```

The development server runs the Express API and Vite frontend together at:

```text
http://localhost:3000
```

### Type-check the Project

```bash
npm run lint
```

### Create a Production Build

```bash
npm run build
```

This creates the frontend production assets in `dist/` and bundles the server as `dist/server.cjs`.

### Run the Production Build

```bash
npm run start
```

The production server listens on port `3000` by default.

### Deploy on Railway

Deploy the whole project as one Railway service. The same server provides both the website and the `/api` routes, so no `VITE_API_URL` variable is needed.

Use these Railway commands:

**Build Command**

```bash
npm run build
```

**Start Command**

```bash
npm start
```

Railway provides the `PORT` variable automatically. The server uses it when starting.

### Deploy on Vercel

The Vercel deployment includes the API routes under `/api`. Add `MONGODB_URI` and, optionally, `MONGODB_DB` in the Vercel project's environment variables. Vercel's filesystem is not persistent, so MongoDB is required for registrations and other saved data. Redeploy after setting the variables.

## API Areas

The backend exposes the following primary API groups under `/api`:

- `/api/auth`: registration, login, current-user lookup, and session flows
- `/api/menu`: menu browsing, menu management, availability, and stock updates
- `/api/orders`: order creation, order history, kitchen queue, status changes, and cancellation

Protected operations require a valid bearer token and the appropriate role.

## Branding Asset

The official Bahria University Cafeteria logo is stored at:

```text
public/assets/bahria-cafeteria-logo.png
```

The application name shown in the interface and metadata is **Bahria Table**.
