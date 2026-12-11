# Evently — Event Ticket Booking System

Evently is a full-stack web application for discovering events and reserving tickets. It provides a customer booking experience and a role-protected admin area for managing events and viewing bookings.

## Features

### Customer
- Browse upcoming events without signing in; authentication is required to book tickets.
- Search events by name, venue, category, and description.
- Filter by event category and sort by date or ticket price.
- View event details, ticket prices, and remaining seat availability.
- Reserve tickets with attendee name, email, phone number, and an optional note for accessibility or other requests.
- Review booking references, attendee details, booking status, and the price recorded at checkout in **My Bookings**.
- Print a booking summary and copy its booking reference.
- Cancel an eligible future confirmed booking; the reserved seats are returned to the event inventory.

### Admin
- Access a protected dashboard with event, ticket, booking, and confirmed-revenue summaries.
- Create, update, and delete events, subject to booking constraints.
- Add seats to an event's inventory.
- View recent bookings and attendee contact details.
- Use unique event codes, validated by the application and database.

### Authentication and booking safeguards
- JWT-based authentication and bcrypt password hashing.
- Public event discovery, authenticated booking, and admin-only event management.
- Zod validation for authentication, event, and checkout input.
- Database transactions for seat reservation to help prevent overselling.
- A customer can have one active booking per event and can book again after cancelling the earlier booking.
- Each booking stores a price snapshot and a unique booking reference.
- Cancellation checks booking ownership, booking status, and event start time.
- Helmet security headers, configured CORS, JSON body-size limits, and authentication rate limiting.

> **Limitations:** A payment gateway and email/SMS delivery are not integrated. The current application confirms reservations directly and should not be described as a live payment system.

## Technology stack

| Area | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide |
| Backend | Node.js, Express, TypeScript, Zod |
| Database | SQLite, Prisma ORM |
| Authentication | JWT, bcryptjs |
| Testing tools | Vitest, React Testing Library |

## Prerequisites

- Node.js 20 or later
- npm 10 or later
- Git (for cloning the repository)

## Getting started

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd event-ticket-booking-system
```

Replace `<YOUR_GITHUB_REPOSITORY_URL>` with the URL of your GitHub repository.

### 2. Configure and start the backend

Open a terminal in the project root and run:

```bash
cd backend
npm install --include=dev
```

Create a file named `.env` inside `backend/` and add:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="replace-with-a-long-random-secret"
PORT=4000
CLIENT_ORIGIN="http://localhost:5173"
```

Generate the Prisma client, create/apply the local database migration, seed the demo data, and start the API:

```bash
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run seed
npm run dev
```

The backend should be available at `http://localhost:4000`.

- API base URL: `http://localhost:4000/api`
- Health check: `http://localhost:4000/api/health`

The seed script creates local demo accounts:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@evently.dev` | `Admin123!` |
| Customer | `user@evently.dev` | `User123!` |

These credentials are for local demonstration only. Change the demo passwords and use a strong, private JWT secret before deploying anywhere. Never commit `.env` files or real secrets.

### 3. Configure and start the frontend

Open a second terminal in the project root:

```bash
cd frontend
npm install
```

Create a file named `.env` inside `frontend/`:

```env
VITE_API_URL="http://localhost:4000/api"
```

Start the frontend development server:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## API overview

All endpoints are prefixed with `/api`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register a customer account |
| `POST` | `/auth/login` | Public | Log in and receive a JWT |
| `GET` | `/events` | Public | Retrieve the upcoming event catalogue |
| `GET` | `/events/search` | Public | Search and filter events |
| `POST` | `/events` | Admin | Create an event |
| `PUT` | `/events/:id` | Admin | Update an event |
| `DELETE` | `/events/:id` | Admin | Delete an event when permitted by booking constraints |
| `POST` | `/events/:id/book` | Authenticated | Reserve tickets with attendee details |
| `POST` | `/events/:id/add-seats` | Admin | Increase event seat inventory |
| `GET` | `/bookings/me` | Authenticated | Retrieve the current user's bookings |
| `GET` | `/bookings/admin` | Admin | View recent bookings and customer details |
| `POST` | `/bookings/:id/cancel` | Booking owner | Cancel an eligible booking |

Example checkout request body:

```json
{
  "tickets": 2,
  "attendeeName": "Alex Morgan",
  "attendeeEmail": "alex@example.com",
  "attendeePhone": "+91 98765 43210",
  "attendeeNotes": "Wheelchair-accessible seating requested"
}
```

## Database notes

The application uses SQLite through Prisma. The local database is created from the Prisma schema when the migration command is run. The database file is local development data and should not be committed to GitHub.

If you are upgrading an existing local database after schema changes, back it up first and follow the instructions in [the upgrade guide](docs/UPGRADE_GUIDE.md). For a fresh setup, use the migration command in the backend setup section.

## Build and test

Run these commands from their respective directories after installing dependencies.

Backend:

```bash
cd backend
npm run build
npm test
```

Frontend:

```bash
cd frontend
npm run build
npm test
```

Tests should be run against a configured test database where applicable. Do not use a production database as a test database. Record the actual command results in `TEST_REPORT.md`; the presence of test files alone does not mean the tests have passed.

## Screenshots

Add genuine screenshots of the running application to `docs/screenshots/` if you want to include a visual preview. The existing `docs/preview.svg` is a design preview, not a screenshot of the running application.

## AI assistance disclosure

AI assistance (ChatGPT) was used during development for planning, reviewing implementation approaches, drafting code changes, and troubleshooting. The project should be reviewed, run, and tested by its submitter, who should be able to explain the implementation and identify any AI-assisted work. Do not describe AI-generated code as independently authored. If the assessment requires an AI conversation export, include an accurate, complete export rather than a fabricated or reconstructed history.

## Verification status

This repository contains the project source code and setup instructions. Build and test results depend on the environment in which the commands are run. Update `TEST_REPORT.md` with the actual output from your own runs and verify the main user journeys before submitting the project. Do not claim that all workflows or tests have been verified unless you have done so.
