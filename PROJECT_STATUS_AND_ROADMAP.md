# Project Status, Scope, and Roadmap

## Project goal

Build a practical personal finance web application that records transactions across multiple accounts, gives a clear view of balances, and eventually supports transfers, wallets, credit cards, and useful financial analytics.

## What has been built

### Backend

- Spring Boot backend using Java 22.
- PostgreSQL persistence (Neon database).
- Account entity and APIs for creating/listing accounts and querying balances.
- Transaction entity and APIs for creating, listing, updating, and deleting transactions.
- Transactions associated with accounts using an account ID.
- Transaction filtering through backend query parameters/Specifications (type, category, date range).
- Store-purchase line items with item name, quantity, weight, unit price, item discount, and item category.
- Frontend transaction filters for date, type, category, merchant, payment method, account, product/item, and item category.
- Clickable transaction-category, merchant, product, and item-category filter links.
- Item-aware filtered expense summaries: product and item-category filters sum matching line items only.
- Live line-item and overall discount calculations in the add and edit forms.
- Income and expense aggregate queries.
- Account summary calculations using opening balance + income - expenses.
- CORS configuration for the local Vite frontend.
- Global exception handling and request DTO validation (including account selection for new transactions).

### Frontend

- React + Vite application.
- Axios API client.
- Add Transaction form that fetches accounts and submits transactions.
- Transaction table.
- Edit transaction flow.
- Delete transaction flow.
- Balance Summary display with overall and per-account balances.
- Basic functional UI; visual polish has intentionally been deferred.

### Database / testing notes

- Neon PostgreSQL is used as the database.
- The frontend and backend have been run locally.
- Adding a transaction and deleting a transaction have been confirmed working during development.
- Edit flow was implemented, but its end-to-end verification was not confirmed in the notes available here.
- Some older transactions may have no account assigned.
- Account naming/opening-balance changes were discussed; exact current database values should be checked directly in the database.

## What we intended to build

The longer-term scope includes:

- Multi-account personal finance tracking.
- Income and expense records with categories, merchant, payment method, dates, and notes.
- Account-specific and consolidated balances.
- Account-to-account transfers without counting transfers as income or expenses.
- Wallet tracking (for example, UPI Lite) including top-ups and wallet purchases.
- Credit-card tracking and bill repayment without double-counting expenses.
- Better reports and visualizations for spending and income.
- Improved user interface and usability.

## Current limitations

- Transfers are not implemented as a dedicated transaction model/workflow.
- UPI Lite/wallet flow is deferred. A separate wallet account and top-up/payment logic still need to be designed and implemented.
- Credit-card payments currently lack dedicated liability/payment logic.
- Transactions without an account may be excluded from account-specific balance calculations.
- Balance summary refresh after transaction changes may need coordinated refresh/state handling.
- UI styling, responsive layout, and broader usability improvements remain pending.
- No authentication, authorization, deployment, production hardening, or comprehensive automated test suite has been established in the project notes.

## Suggested next steps

### Priority 1 — Validate existing functionality

1. Test editing a transaction end-to-end.
2. Check behavior for transactions with no account association and make the edit form handle them safely.
3. Ensure balance summary refreshes after adding, editing, or deleting a transaction.
4. Review account records and opening balances directly in the database.

### Priority 2 — Model transfers properly

1. Decide how transfers will be represented (dedicated transfer entity or transaction type with source/destination accounts).
2. Implement transfer creation, validation, and persistence.
3. Ensure transfers affect the source and destination balances appropriately.
4. Exclude transfers from income and expense totals.
5. Add transfer UI and tests.

### Priority 3 — Wallet / UPI Lite support

1. Add a wallet account, if desired.
2. Track bank-to-wallet top-ups as transfers.
3. Record wallet spending against the wallet account.
4. Ensure bank and wallet balances reconcile and consolidated balance is not inflated.

### Priority 4 — Credit-card support

1. Define credit-card account semantics (outstanding balance/credit limit and purchases).
2. Record card purchases and repayments appropriately.
3. Avoid counting repayments as new expenses.
4. Add card balance and payment views.

### Priority 5 — Reports and quality of life

- Monthly income/expense summaries.
- Category breakdown and charts.
- Filtering and search in the UI.
- Budgeting and recurring transactions, if useful.
- Export/import (CSV) and backup options.

### Priority 6 — Polish and release readiness

- Improve styling and responsive design.
- Add frontend validation and clearer error messages.
- Add backend and frontend automated tests.
- Add authentication if the app is to be used beyond a trusted local environment.
- Configure secrets securely and prepare deployment.

## Working principle

Implement one feature at a time, verify it locally, and then move to the next. Keep the initial focus on correctness of account balances and transaction handling before adding complex dashboards or styling.
