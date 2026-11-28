# Personal Finance Tracker Frontend

React and Vite frontend for the Personal Finance Tracker.

## Features

- Add and edit income and expense transactions.
- Add store purchases with item name, quantity, grams, original unit price, item discount, and item category.
- Show original, discount, and after-discount values while entering or editing store items.
- Filter transactions by date, type, category, merchant, payment method, account, product/item, and item category.
- Click category, merchant, product, or item-category values in the transaction table to apply filters.
- Calculate item-aware totals when product or item-category filters are active.
- Create, view, edit, and delete accounts and transactions.

## Run locally

```powershell
npm install
npm run dev
```

The application expects the backend API at `http://localhost:8080/api`.

## Validation

```powershell
npm run build
npm run lint
```
