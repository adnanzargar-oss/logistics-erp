# PlanetERP - Logistics ERP

A comprehensive Logistics ERP system built with Node.js, Express, SQLite, React, Vite, and Tailwind CSS. Manage bookings, deliveries, fleet, finance, invoices, quotations, and more with dark mode support and WhatsApp integration.

## 📋 Features

| Category | Features |
|----------|----------|
| **Overview** | Dashboard, Calendar |
| **Sales & Intake** | Quotations, Bookings (LRR), Customers, LR Search |
| **Warehouse & Dispatch** | Warehouses, Receiving, Loading, Deliveries, POD (Proof of Delivery), Barcodes |
| **Fleet** | Fleet Management, Fuel Tracking, Maintenance |
| **Finance** | Invoices, Payments, Expenses, Reports |

### Key Capabilities
- **Quotations** — Create customer quotations with auto-calculating pricing (Rate + Freight → Total → GST → Grand Total) and LRR-style print output
- **Bookings/LRR** — Create consignment notes with consignor/consignee details, material info, charges, E-Way bill, and print LRR/Invoice
- **POD (Proof of Delivery)** — Search out-for-delivery deliveries, capture/upload POD photos, mark as delivered
- **Dark Mode** — Persistent dark mode across the entire app (light mode removed)
- **Two-Factor Authentication (2FA)** — TOTP-based authentication with backup codes
- **WhatsApp Integration** — Send invoices and delivery status via WhatsApp using OpenWA gateway
- **Bank Information** — Store and manage bank details in the Payments tab, reflected on printed documents
- **Mobile-First Layout** — Responsive forms and tables optimized for mobile devices

## 🛠 Tech Stack

**Frontend:**
- React 19 + Vite 6
- TypeScript
- Tailwind CSS
- Lucide React icons
- html5-qrcode (barcode scanning)

**Backend:**
- Node.js + Express
- TypeScript + tsx
- better-sqlite3 (SQLite)
- JWT authentication
- bcryptjs password hashing

**External:**
- OpenWA — WhatsApp API Gateway (for WhatsApp integration)

## 🚀 Quick Start

### Prerequisites
- Node.js 20+

### 1. Clone the repository
```bash
git clone https://github.com/adnanzargar-oss/logistics-erp.git
cd logistics-erp
```

### 2. Install dependencies
```bash
# Root (concurrently)
npm install

# Server
cd server && npm install

# Client
cd ../client && npm install
```

### 3. Environment variables

Create a `.env` file in the `server/` directory:

```env
# Server
PORT=3001
JWT_SECRET=your-super-secret-key-change-in-production
NODE_ENV=development

# WhatsApp (OpenWA) — optional
WA_API_URL=http://localhost:2785
WA_API_KEY=your-openwa-api-key
WA_SESSION_ID=erp

# Data directory (SQLite)
DATA_DIR=./data
```

### 4. Run in development
```bash
# From the project root
npm run dev
```

This starts both servers concurrently:
- **API:** http://localhost:3001
- **Client:** http://localhost:5173

### 5. Build for production
```bash
npm run build
```

## 🔐 Default Login

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | *(set during first login / seed)* |

> ⚠️ Change the default password immediately after first login.  
> ⚠️ **Never commit real passwords or secrets to Git.** Use environment variables for all secrets (`JWT_SECRET`, `WA_API_KEY`, etc.).

## 🔐 Two-Factor Authentication (2FA)

## 🔐 Two-Factor Authentication (2FA)

2FA is available for all users. Enable it after logging in:

1. Log in with your credentials
2. Go to **Edit Profile** from the user dropdown
3. Enable 2FA — scan the QR code with Google Authenticator/Authy
4. Save the backup codes (each works once)

On subsequent logins, you'll be prompted for the 6-digit authenticator code (or a backup code) after entering your password.

## 📱 WhatsApp Integration (OpenWA)

Send invoices and delivery status via WhatsApp:

1. Deploy OpenWA separately (see [rmyndharis/OpenWA](https://github.com/rmyndharis/OpenWA))
2. Configure `WA_API_URL`, `WA_API_KEY`, and `WA_SESSION_ID` in the server `.env`
3. Pair your WhatsApp via the OpenWA dashboard (QR code)
4. Use the **WhatsApp** button on Invoice or Delivery detail pages to send

## 🏗 Project Structure

```
logistics-erp/
├── client/                 # Vite + React frontend
│   ├── src/
│   │   ├── components/     # UI components (Modals, Sidebar, Tables, etc.)
│   │   ├── pages/          # Page components (Bookings, Invoices, etc.)
│   │   ├── api.ts          # API client
│   │   ├── ThemeContext.tsx# Dark mode context
│   │   ├── AuthContext.tsx # Auth context
│   │   ├── ToastContext.tsx# Toast notifications
│   │   ├── types.ts        # TypeScript types
│   │   └── permissions.ts  # Module permissions
│   └── index.css           # Global styles + dark mode overrides
├── server/                 # Express + SQLite backend
│   ├── src/
│   │   ├── routes/         # API route modules
│   │   ├── middleware/     # Auth middleware
│   │   ├── services/       # WhatsApp, TOTP services
│   │   ├── database.ts     # SQLite schema & seed
│   │   └── index.ts        # Entry point
│   └── data/               # SQLite database file
├── render.yaml             # Render.com deployment config
└── package.json            # Root scripts (concurrently)
```

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login (returns temp_token if 2FA enabled) |
| POST | `/api/auth/2fa/login` | Verify 2FA token/backup code |
| POST | `/api/auth/2fa/enroll` | Enroll 2FA (generate secret + QR) |
| POST | `/api/auth/2fa/enable` | Enable 2FA |
| POST | `/api/auth/2fa/disable` | Disable 2FA |

### Core Modules
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/bookings` | List/create bookings |
| GET/PUT/DELETE | `/api/bookings/:id` | Booking CRUD |
| GET/POST | `/api/quotations` | List/create quotations |
| GET/PUT/DELETE | `/api/quotations/:id` | Quotation CRUD |
| GET/POST | `/api/invoices` | List/create invoices |
| GET/PUT/DELETE | `/api/invoices/:id` | Invoice CRUD |
| GET/POST | `/api/deliveries` | List/create deliveries |
| GET/PUT/DELETE | `/api/deliveries/:id` | Delivery CRUD |
| GET/POST | `/api/customers` | Customers CRUD |
| GET/POST | `/api/vehicles` | Vehicles CRUD |
| GET/POST | `/api/payments` | Payments CRUD |
| GET/POST | `/api/expenses` | Expenses CRUD |
| GET/POST | `/api/warehouses` | Warehouses CRUD |
| GET/POST | `/api/fuel` | Fuel tracking CRUD |
| GET/POST | `/api/maintenance` | Maintenance CRUD |
| GET/POST | `/api/receivings` | Receivings CRUD |
| GET/POST | `/api/loadings` | Loadings CRUD |
| GET | `/api/dashboard` | Dashboard stats |
| GET | `/api/search` | Global search (LRR/Load/Delivery) |

### WhatsApp
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/whatsapp/status` | WhatsApp session status |
| POST | `/api/whatsapp/send-text` | Send text message |
| POST | `/api/whatsapp/send-invoice/:id` | Send invoice via WhatsApp |
| POST | `/api/whatsapp/send-delivery/:id` | Send delivery status via WhatsApp |

### Company Settings
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/company-settings` | Get company/bank settings |
| PUT | `/api/company-settings` | Update company/bank settings |

## 🧩 Module Permissions

Super admins can manage module permissions for users via the **Users** page. Each module has `tabs` and `actions` (create, edit, delete).

## 🌙 Dark Mode

The app runs in dark mode only. The preference is stored in `localStorage` and persists across refreshes.

## 📄 Print Templates

- **LRR Print** — LRR-style multi-copy print with company header, route bar, parties, material, charges, bank info, terms, signatures
- **Invoice Print** — Customer invoice print with pricing breakdown and bank info
- **Quotation Print** — Customer quotation print (LRR layout, orange theme, no bank info)
- **Delivery Sheet** — Delivery sheet print

## 🚀 Deployment

### Render (recommended)
The project includes `render.yaml` for Render.com deployment:

1. Connect your GitHub repo to Render
2. Create a new Web Service
3. Use the `render.yaml` configuration or set manually:
   - Build: `cd server && npm install && npm run build`
   - Start: `cd server && node dist/index.js`
   - Disk: 1GB mounted at `/data` for SQLite

### Docker
Build the server image:
```bash
docker build -t logistics-erp .
```

## 📄 License

MIT License

## 👨‍💻 Author

**Solomon Adnan** — Planet Transport Pvt Ltd.  
Tengpora Bypass, Srinagar-190010  
Ph: 9419428505, 9906661400

v1.0.1