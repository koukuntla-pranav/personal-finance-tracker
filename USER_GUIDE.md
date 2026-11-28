# Personal Finance Tracker — User Guide

This guide explains how to use the currently implemented version of the Personal Finance Tracker.

## Start the application

1. Start the Spring Boot backend in the backend project folder using `./mvnw spring-boot:run` (Windows PowerShell: `\.\mvnw spring-boot:run`).
2. Start the React frontend in its folder with `npm run dev`.
3. Open the Vite URL printed in the frontend terminal, normally `http://localhost:5173`.

## Accounts

Accounts are created through the backend account API. Accounts have details such as bank name, account name, account type, account number/reference, and opening balance.

The balance summary displays the consolidated balance and individual account balances. These are calculated using opening balances and transactions associated with each account.

## Add a transaction

On the Add Transaction form:

1. Enter the amount.
2. Choose Income or Expense.
3. Select a category.
4. Set the transaction date.
5. Enter the merchant/payee (such as the shop, service, or recipient).
6. Choose the payment method.
7. Add optional notes.
8. Select the account associated with the transaction.
9. Submit the form.

A successful submission saves the transaction to the backend.

### Store purchase

Turn on **Store purchase** to enter individual store items.

For each item, enter:

- Item name.
- Quantity.
- Optional weight in grams.
- Original unit price.
- Item discount.
- Item category.

The form displays the original line amount, item discount, and amount after discount as values are entered. Use **Overall discount** for a discount applied to the whole purchase. The calculated transaction amount is:

`sum(quantity × unit price − item discount) − overall discount`

Each line item must meet the validation limits configured by the form and backend.

## View transactions

The transaction table lists recorded transactions and includes date, type, category, merchant, payment method, account, amount, and actions.

Store purchases also show their individual items. Product names and item categories are shown as filter links.

## Filter transactions

Use the transaction filters to filter by date range, transaction type, category, merchant, payment method, account, product/item, item category, and sort order.

- **Category** filters the transaction category.
- **Product / Item** filters transactions containing that exact item name.
- **Item category** filters transactions containing an item in that category.
- Clicking an item name or item category in the table applies the corresponding filter.
- **Reset filters** clears the filters and restores the newest-first sort.

When a product or item-category filter is active, the expense summary totals only the matching line items. It does not include unrelated items in the same purchase.

## Edit a transaction

Use the Edit action on a transaction to load its fields into the edit form. Make your changes and save them, or cancel editing.

## Delete a transaction

Use Delete and confirm the prompt. The transaction is removed from the database and the table updates.

## View balances

The Balance Summary section shows overall income, expenses, total current balance, and individual account balances. The values come from the account summary API.

## Categories and merchant examples

Choose categories that describe the actual spending, for example:

- Food: merchant could be a restaurant, cafe, or grocery store.
- Shopping: merchant could be the store or online service.
- Transport: merchant could be a fuel station, ride service, or transit provider.
- Credit Card Payment: merchant can be `Credit Card Bill Payment` (currently a workaround, not a proper transfer).
- Bank-to-wallet top-up: merchant can be `UPI Lite Top-up` (planned proper transfer handling is not implemented yet).

## Important: transfers and credit-card bill payments

At present, the application does not have a dedicated transfer transaction type. If you record a transfer as an expense in one account and income in another, consolidated income/expense figures can be misleading. Similarly, recording credit-card bill repayment as an expense can double-count spending if the original card purchases were already recorded.

The transfer workflow is planned. Until it exists, use consistent labels/notes and understand that these temporary records may affect totals.

## Troubleshooting

- **Frontend cannot connect:** Confirm the backend is running at `http://localhost:8080` and the frontend API client points there.
- **Database connection error:** Check PostgreSQL/Neon connection settings and credentials in backend configuration.
- **Account missing from form:** Confirm the account exists through the account API and refresh the frontend.
- **Balance seems incorrect:** Check opening balance and transactions associated with that account. Older unassigned transactions may not affect account-level calculations.
