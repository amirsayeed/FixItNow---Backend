# FixItNow Backend

A backend API for a home services marketplace. Customers browse services, book qualified technicians, pay through SSLCommerz, and leave reviews. Technicians manage their profile, services, and availability, and handle bookings. Admins manage users, categories, and bookings.

## Live API

- Base URL: `https://fixitnow-backend-fawn.vercel.app`
- API docs: `https://app.swaggerhub.com/apis/befreshplc/assignment-4/1.0.0`
- Admin email: `admin@fixitnow.com`
- Admin password: `admin123`

## Tech Stack

| Technology            | Purpose                             |
| --------------------- | ----------------------------------- |
| Node.js + Express     | REST API                            |
| TypeScript (ESM)      | Type safety                         |
| PostgreSQL + Prisma 7 | Database and ORM                    |
| JWT + bcryptjs        | Authentication and password hashing |
| SSLCommerz            | Payment gateway (sandbox)           |
| Vercel                | Deployment                          |
| Postman               | API testing and documentation       |

## Roles

| Role       | Description                                                     |
| ---------- | --------------------------------------------------------------- |
| Customer   | Browses services, books technicians, pays, cancels, and reviews |
| Technician | Manages profile, services, availability, and bookings           |
| Admin      | Manages users, categories, and all bookings                     |

Users pick `CUSTOMER` or `TECHNICIAN` at registration. Admin accounts are promoted directly in the database.

## Booking Lifecycle

```
REQUESTED → ACCEPTED → PAID → IN_PROGRESS → COMPLETED
    ↓            ↓
 DECLINED    CANCELLED (customer, before IN_PROGRESS)
```

- A customer books a technician's available slot. The slot is marked as booked.
- The technician accepts or declines. Declining releases the slot.
- The customer pays. Payment verification moves the booking to `PAID`.
- The technician starts and completes the job.
- The customer reviews the technician after completion.

## Project Structure

```
src/
├── app.ts                  Express app and route mounting
├── server.ts               Local server startup
├── config/                 Environment configuration
├── errors/                 AppError class
├── lib/prisma.ts           Shared Prisma client
├── middlewares/            Auth, role check, 404, global error handler
├── modules/
│   ├── auth/               Register, login, current user
│   ├── public/             Categories, services, technician browsing
│   ├── technician/         Profile, bookings
│   ├── service/            Technician services
│   ├── availability/       Technician time slots
│   ├── booking/            Customer bookings
│   ├── payment/            SSLCommerz initiation, callbacks, history
│   ├── review/             Customer reviews
│   ├── customer/           Customer profile
│   ├── category/           Admin category management
│   └── admin/              User management, all bookings
└── utils/                  Password, JWT, validation helpers
api/index.ts                Vercel entry point
prisma/schema.prisma        Database schema
```

## Setup

### Prerequisites

- Node.js 20 or later
- A PostgreSQL database (Prisma Postgres or any Postgres host)
- SSLCommerz sandbox credentials

### Installation

```bash
git clone https://github.com/amirsayeed/FixItNow---Backend
cd FixItNow---Backend
npm install
cp .env.example .env
```

Fill in the values in `.env`, then run the migration and start the dev server:

```bash
npx prisma migrate dev
npm run dev
```

The server runs at `http://localhost:5000`.

### Environment Variables

| Variable                    | Description                                       |
| --------------------------- | ------------------------------------------------- |
| `DATABASE_URL`              | PostgreSQL connection string                      |
| `JWT_SECRET`                | Secret used to sign tokens                        |
| `JWT_EXPIRES_IN`            | Token lifetime, such as `7d`                      |
| `PORT`                      | Local server port                                 |
| `SSLCOMMERZ_STORE_ID`       | SSLCommerz sandbox store ID                       |
| `SSLCOMMERZ_STORE_PASSWORD` | SSLCommerz sandbox store password                 |
| `SSLCOMMERZ_IS_LIVE`        | `false` for sandbox, `true` for production        |
| `BACKEND_URL`               | Public URL of the API, used for payment callbacks |

## Scripts

| Command         | Purpose                               |
| --------------- | ------------------------------------- |
| `npm run dev`   | Start the dev server with auto-reload |
| `npm run build` | Compile TypeScript to `dist/`         |
| `npm start`     | Run the compiled server               |

## Response Format

Every response follows one of two shapes.

Success:

```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Validation failed",
  "errorDetails": {
    "email": "A valid email is required"
  }
}
```

## API Endpoints

Protected routes need the header `Authorization: Bearer <token>`.

### Auth

| Method | Endpoint             | Access             | Description                        |
| ------ | -------------------- | ------------------ | ---------------------------------- |
| POST   | `/api/auth/register` | Public             | Register as customer or technician |
| POST   | `/api/auth/login`    | Public             | Log in and receive a JWT           |
| GET    | `/api/auth/me`       | Any logged-in user | Current user details               |

### Public Browsing

| Method | Endpoint               | Access | Description                                                                                    |
| ------ | ---------------------- | ------ | ---------------------------------------------------------------------------------------------- |
| GET    | `/api/categories`      | Public | Active service categories                                                                      |
| GET    | `/api/services`        | Public | Services with filters: `categoryId`, `location`, `search`, `minPrice`, `maxPrice`, `minRating` |
| GET    | `/api/technicians`     | Public | Technicians with filters: `location`, `search`, `minRating`                                    |
| GET    | `/api/technicians/:id` | Public | Technician profile with services and reviews                                                   |

### Technician

| Method | Endpoint                       | Access     | Description                                                    |
| ------ | ------------------------------ | ---------- | -------------------------------------------------------------- |
| PUT    | `/api/technician/profile`      | Technician | Update bio, experience, location                               |
| POST   | `/api/technician/services`     | Technician | Create a service                                               |
| GET    | `/api/technician/services`     | Technician | List own services                                              |
| PATCH  | `/api/technician/services/:id` | Technician | Update a service                                               |
| DELETE | `/api/technician/services/:id` | Technician | Delete a service without bookings                              |
| POST   | `/api/technician/availability` | Technician | Add a time slot                                                |
| GET    | `/api/technician/availability` | Technician | List own time slots                                            |
| GET    | `/api/technician/bookings`     | Technician | List bookings                                                  |
| PATCH  | `/api/technician/bookings/:id` | Technician | Set status: `ACCEPTED`, `DECLINED`, `IN_PROGRESS`, `COMPLETED` |

### Customer

| Method | Endpoint                   | Access   | Description                 |
| ------ | -------------------------- | -------- | --------------------------- |
| PUT    | `/api/customer/profile`    | Customer | Update name                 |
| POST   | `/api/bookings`            | Customer | Book a service slot         |
| GET    | `/api/bookings`            | Customer | List own bookings           |
| GET    | `/api/bookings/:id`        | Customer | Booking details             |
| PATCH  | `/api/bookings/:id/cancel` | Customer | Cancel before `IN_PROGRESS` |
| POST   | `/api/reviews`             | Customer | Review a completed booking  |

### Payments

| Method | Endpoint                | Access     | Description                                         |
| ------ | ----------------------- | ---------- | --------------------------------------------------- |
| POST   | `/api/payments/create`  | Customer   | Start an SSLCommerz payment for an accepted booking |
| GET    | `/api/payments`         | Customer   | List own payments                                   |
| GET    | `/api/payments/:id`     | Customer   | Payment details                                     |
| POST   | `/api/payments/success` | SSLCommerz | Success redirect, verified before marking paid      |
| POST   | `/api/payments/fail`    | SSLCommerz | Failure redirect                                    |
| POST   | `/api/payments/cancel`  | SSLCommerz | Cancel redirect                                     |
| POST   | `/api/payments/ipn`     | SSLCommerz | Server-to-server notification                       |

### Admin

| Method | Endpoint                    | Access | Description                              |
| ------ | --------------------------- | ------ | ---------------------------------------- |
| GET    | `/api/admin/users`          | Admin  | List all users                           |
| PATCH  | `/api/admin/users/:id`      | Admin  | Ban or unban a user                      |
| GET    | `/api/admin/bookings`       | Admin  | List all bookings                        |
| GET    | `/api/admin/categories`     | Admin  | List all categories                      |
| POST   | `/api/admin/categories`     | Admin  | Create a category                        |
| PATCH  | `/api/admin/categories/:id` | Admin  | Rename or activate/deactivate a category |

## Key Design Decisions

- **Slots are booked once.** A slot's `isBooked` flag blocks double booking. Declined and cancelled bookings release the flag, but the database still links each slot to only one booking, so a released slot can't be rebooked. This keeps the schema simple.
- **Payments are verified server-side.** A success callback alone doesn't mark a payment complete. The server asks SSLCommerz to validate the transaction ID and amount first.
- **IPN and success share one handler.** Either path can arrive first, and a repeat call is ignored once the payment is `COMPLETED`.
- **Ban checks run on every request.** The auth middleware reads the user's status from the database, so a ban takes effect immediately instead of waiting for the token to expire.
- **Prices come from the database.** Payment amounts are taken from the service price, never from the request.

## Testing

Import the Postman collection from the `docs/` folder, then:

1. Log in as the admin, technician, and customer, and save each token as a collection variable.
2. Run the requests in folder order: Auth, Admin, Technician, Customer, Bookings, Payments, Reviews.
3. For payments, use the SSLCommerz sandbox test card details from their documentation.

## Deployment

The project deploys to Vercel. `api/index.ts` exports the Express app, and `vercel.json` rewrites all requests to it.

1. Import the repository on Vercel.
2. Add the environment variables from `.env.example`, using real values.
3. Set `BACKEND_URL` to the Vercel domain, then redeploy.

## Notes

- The database schema is managed with Prisma migrations. Run `npx prisma migrate deploy` in production.
- The generated Prisma client is written to `generated/` and recreated on every install through the `postinstall` script.
