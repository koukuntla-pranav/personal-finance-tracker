# Personal Finance Tracker

A personal finance tracking web application built with **Spring Boot**, **React**, and **PostgreSQL (Neon)**. Track income and expenses across accounts, view account balances, and manage transactions through a simple web interface.

> This project is under active development. Some planned features are not implemented yet.

## Features implemented

- Create and manage bank accounts.
- Add income and expense transactions and associate them with an account.
- List transactions.
- Edit and delete transactions.
- Store-purchase transactions with product names, quantities, weights, item categories, item discounts, and an overall discount.
- Filter transactions by date, type, transaction category, merchant, payment method, account, product/item, and item category.
- Filter totals that add matching transaction totals or matching store-line-item totals, rather than mixing whole transactions with item-level filters.
- Live discount previews for each store item and for the overall transaction.
- View account-level balances and a consolidated summary.
- Backend persistence using PostgreSQL hosted on Neon.

## Tech stack

**Backend:** Java 22, Spring Boot 4, Spring Data JPA, Maven  
**Database:** PostgreSQL (Neon)  
**Frontend:** React, Vite, JavaScript, Axios, React Router, Recharts, Lucide React  

## Project structure

```text
finance-tracker/                 # Spring Boot backend
finance-tracker-frontend/        # React + Vite frontend
```

### Backend

The backend is organized into controllers, services, repositories, entities, DTOs, configuration, and exception handling.

### Frontend

The frontend contains transaction entry, transaction listing/editing, balance summary components, and a shared Axios API client.

## Run locally

### Prerequisites

- Java 22
- Node.js and npm
- PostgreSQL database (or a Neon PostgreSQL database)

### 1. Start the backend

Open a terminal in the backend directory:

```powershell
cd "D:\Expense tracker site\finance-tracker"
```

Create `finance-tracker/.env` from `finance-tracker/.env.example`, then set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`. The `.env` file is ignored by Git.

Run:

```powershell
.\run-backend.ps1
```

The backend is expected to run at `http://localhost:8080`.

### 2. Start the frontend

Open another terminal:

```powershell
cd "D:\Expense tracker site\finance-tracker-frontend"
npm install
npm run dev
```

Vite will print the local URL, typically `http://localhost:5173`.

## API endpoints currently implemented

### Transactions

- `POST /api/transactions` — create a transaction
- `GET /api/transactions` — retrieve transactions (supports backend filters)
- `PUT /api/transactions/{id}` — update a transaction
- `DELETE /api/transactions/{id}` — delete a transaction

### Accounts

- `POST /api/accounts` — create an account
- `GET /api/accounts` — retrieve accounts
- `GET /api/accounts/{id}/balance` — retrieve an account balance
- `GET /api/accounts/summary` — retrieve consolidated and per-account summary

## Notes and limitations

- This is a personal/local development project and is not yet hardened for production use.
- Transfers between accounts and credit-card bill payments are not yet modeled as a dedicated transfer workflow. Recording them as ordinary expenses/income can distort reports.
- Legacy transactions that were created without an associated account may remain unassigned.
- The interface is intentionally basic while functionality is being developed.

## Roadmap

See [`PROJECT_STATUS_AND_ROADMAP.md`](PROJECT_STATUS_AND_ROADMAP.md) for what has been built, ideas planned, and suggested next steps. See [`USER_GUIDE.md`](USER_GUIDE.md) for usage instructions.
