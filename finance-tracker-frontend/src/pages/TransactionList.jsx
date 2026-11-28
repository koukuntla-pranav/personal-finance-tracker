
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api";

function TransactionList({ limit = null }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [isStorePurchase, setIsStorePurchase] = useState(false);
  const [sortBy, setSortBy] = useState("date-desc");
  const [filters, setFilters] = useState({
    datePreset: "all",
    startDate: "",
    endDate: "",
    transactionType: "all",
    category: searchParams.get("category") || "all",
    merchant: searchParams.get("merchant") || "all",
    itemName: searchParams.get("itemName") || "all",
    itemCategory: searchParams.get("itemCategory") || "all",
    paymentMethod: "all",
    accountId: "all",
  });

  const [editData, setEditData] = useState({});

  async function fetchTransactions() {
    try {
      const response = await api.get("/transactions");
      setTransactions(response.data);
    } catch (error) {
      console.error(error);
      alert("Could not load transactions");
    } finally {
      setLoading(false);
    }
  }

  function formatTransactionDate(dateValue) {
    if (!dateValue) return "-";

    const datePart = String(dateValue).slice(0, 10);
    const [year, month, day] = datePart.split("-");
    return year && month && day ? `${day}/${month}/${year}` : datePart;
  }

  useEffect(() => {
    async function loadPageData() {
      try {
        const [transactionResponse, accountResponse] = await Promise.all([
          api.get("/transactions"),
          api.get("/accounts"),
        ]);
        setTransactions(transactionResponse.data);
        setAccounts(accountResponse.data);
      } catch (error) {
        console.error(error);
        alert("Could not load transactions or accounts");
      } finally {
        setLoading(false);
      }
    }

    loadPageData();
    window.addEventListener("finance-tracker:changed", loadPageData);
    return () =>
      window.removeEventListener("finance-tracker:changed", loadPageData);
  }, []);

  useEffect(() => {
    function refreshTransactions() {
      fetchTransactions();
    }

    window.addEventListener("finance-tracker:changed", refreshTransactions);
    return () =>
      window.removeEventListener("finance-tracker:changed", refreshTransactions);
  }, []);

  useEffect(() => {
    setFilters((previous) => ({
      ...previous,
      category: searchParams.get("category") || "all",
      merchant: searchParams.get("merchant") || "all",
      itemName: searchParams.get("itemName") || "all",
      itemCategory: searchParams.get("itemCategory") || "all",
    }));
  }, [searchParams]);

  function handleEdit(transaction) {
    setEditingId(transaction.id);
    const existingLineItems = (transaction.lineItems || []).map((item) => ({
      name: item.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      discount: item.discount || 0,
      grams: item.grams || "",
      category: item.category || "",
    }));
    setIsStorePurchase(existingLineItems.length > 0);

    setEditData({
      amount: transaction.amount,
      discount: transaction.discount || 0,
      lineItems:
        existingLineItems.length > 0
          ? existingLineItems
          : [{
              name: transaction.category || "Transaction item",
              quantity: "1",
              unitPrice: transaction.amount,
              grams: "",
              discount: "0",
              category: transaction.category || "",
            }],
      transactionType: transaction.transactionType,
      category: transaction.category,
      transactionDate: transaction.transactionDate,
      merchant: transaction.merchant || "",
      paymentMethod: transaction.paymentMethod,
      notes: transaction.notes || "",
      accountId: transaction.account?.id || "",
    });

    window.requestAnimationFrame(() => {
      document
        .getElementById("edit-transaction")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setEditData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleEditLineItemChange(index, event) {
    const { name, value } = event.target;
    setEditData((previous) => ({
      ...previous,
      lineItems: previous.lineItems.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [name]: value } : item
      ),
    }));
  }

  function addEditLineItem() {
    setEditData((previous) => ({
      ...previous,
      lineItems: [
        ...(previous.lineItems || []),
        { name: "", quantity: "1", grams: "", unitPrice: "", discount: "0", category: "" },
      ],
    }));
  }

  function removeEditLineItem(index) {
    setEditData((previous) => ({
      ...previous,
      lineItems: previous.lineItems.filter((_, itemIndex) => itemIndex !== index),
    }));
  }

  async function handleUpdate(event) {
    event.preventDefault();
    const lineItems = isStorePurchase
      ? (editData.lineItems || []).map((item) => ({
          name: item.name,
          quantity: Number(item.quantity),
          grams: item.grams === "" || item.grams == null ? null : Number(item.grams),
          unitPrice: Number(item.unitPrice),
          discount: Number(item.discount) || 0,
          category: item.category,
        }))
      : [];
    const subtotal = lineItems.reduce(
      (sum, item) =>
        sum + item.quantity * item.unitPrice - item.discount,
      0
    );
    const amount = isStorePurchase
      ? Math.max(0, subtotal - (Number(editData.discount) || 0))
      : Number(editData.amount);

    try {
      await api.put(`/transactions/${editingId}`, {
        ...editData,
        amount,
        discount: isStorePurchase ? (Number(editData.discount) || 0) : 0,
        lineItems,
        accountId: Number(editData.accountId),
      });

      window.dispatchEvent(new Event("finance-tracker:changed"));
      alert("Transaction updated successfully!");

      setEditingId(null);
      fetchTransactions();
    } catch (error) {
      console.error(error);
      alert("Failed to update transaction");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this transaction?")) {
      return;
    }

    try {
      await api.delete(`/transactions/${id}`);

      setTransactions((previous) =>
        previous.filter((transaction) => transaction.id !== id)
      );

      window.dispatchEvent(new Event("finance-tracker:changed"));
      alert("Transaction deleted successfully!");
    } catch (error) {
      console.error(error);
      alert("Failed to delete transaction");
    }
  }

  function handleFilterChange(event) {
    const { name, value } = event.target;
    setFilters((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "datePreset" && value !== "custom"
        ? { startDate: "", endDate: "" }
        : {}),
    }));
  }

  function resetFilters() {
    setFilters({
      datePreset: "all",
      startDate: "",
      endDate: "",
      transactionType: "all",
      category: "all",
      merchant: "all",
      itemName: "all",
      itemCategory: "all",
      paymentMethod: "all",
      accountId: "all",
    });
    setSortBy("date-desc");
    navigate("/transactions", { replace: true });
  }

  function filterBy(field, value) {
    setFilters((previous) => ({
      ...previous,
      [field]: value,
    }));
    navigate(`/transactions?${field}=${encodeURIComponent(value)}`);
  }

  function toDateInputValue(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function getDateRange() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (filters.datePreset === "7") {
      const start = new Date(today);
      start.setDate(start.getDate() - 6);
      return { startDate: toDateInputValue(start), endDate: toDateInputValue(today) };
    }

    if (filters.datePreset === "30") {
      const start = new Date(today);
      start.setDate(start.getDate() - 29);
      return { startDate: toDateInputValue(start), endDate: toDateInputValue(today) };
    }

    if (filters.datePreset === "custom") {
      return { startDate: filters.startDate, endDate: filters.endDate };
    }

    return { startDate: "", endDate: "" };
  }

  const dateRange = getDateRange();
  const categories = [...new Set(transactions.map((item) => item.category).filter(Boolean))].sort();
  const merchants = [...new Set(transactions.map((item) => item.merchant).filter(Boolean))].sort();
  const itemNames = [...new Set(
    transactions.flatMap((item) => (item.lineItems || []).map((lineItem) => lineItem.name).filter(Boolean))
  )].sort();
  const itemCategories = [...new Set(
    transactions.flatMap((item) => (item.lineItems || []).map((lineItem) => lineItem.category).filter(Boolean))
  )].sort();
  const paymentMethods = [...new Set(transactions.map((item) => item.paymentMethod).filter(Boolean))].sort();

  const matchingTransactions = transactions.filter((transaction) => {
    if (filters.transactionType !== "all" &&
        transaction.transactionType !== filters.transactionType) {
      return false;
    }
    if (filters.category !== "all") {
      const matchesTransactionCategory = transaction.category === filters.category;
      const matchesLineItemCategory = (transaction.lineItems || []).some(
        (item) => item.category === filters.category
      );
      if (!matchesTransactionCategory && !matchesLineItemCategory) {
        return false;
      }
    }
    if (filters.merchant !== "all" && (transaction.merchant || "") !== filters.merchant) {
      return false;
    }
    if (filters.itemName !== "all" &&
        !(transaction.lineItems || []).some((item) => item.name === filters.itemName)) {
      return false;
    }
    if (filters.itemCategory !== "all" &&
        !(transaction.lineItems || []).some((item) => item.category === filters.itemCategory)) {
      return false;
    }
    if (filters.paymentMethod !== "all" &&
        transaction.paymentMethod !== filters.paymentMethod) {
      return false;
    }
    if (filters.accountId !== "all" &&
        String(transaction.account?.id || "") !== filters.accountId) {
      return false;
    }
    if (dateRange.startDate && transaction.transactionDate < dateRange.startDate) {
      return false;
    }
    if (dateRange.endDate && transaction.transactionDate > dateRange.endDate) {
      return false;
    }
    return true;
  }).sort((a, b) => {
    if (sortBy === "date-asc") {
      return String(a.transactionDate).localeCompare(String(b.transactionDate));
    }
    if (sortBy === "amount-desc") {
      return Number(b.amount) - Number(a.amount);
    }
    if (sortBy === "amount-asc") {
      return Number(a.amount) - Number(b.amount);
    }
    if (sortBy === "merchant-asc") {
      return (a.merchant || "").localeCompare(b.merchant || "");
    }
    if (sortBy === "category-asc") {
      return (a.category || "").localeCompare(b.category || "");
    }

    const dateComparison = String(b.transactionDate).localeCompare(String(a.transactionDate));
    return dateComparison !== 0
      ? dateComparison
      : Number(b.id) - Number(a.id);
  });

  const filteredTransactions = matchingTransactions.slice(
    0,
    limit || undefined
  );
  const filteredIncome = filters.itemName !== "all" || filters.itemCategory !== "all"
    ? matchingTransactions
        .filter((transaction) => transaction.transactionType === "Income")
        .reduce((sum, transaction) =>
          sum + (transaction.lineItems || []).reduce((itemSum, item) => {
            const matchesName =
              filters.itemName === "all" || item.name === filters.itemName;
            const matchesCategory =
              filters.itemCategory === "all" || item.category === filters.itemCategory;
            if (!matchesName || !matchesCategory) return itemSum;
            return itemSum +
              (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0) -
              (Number(item.discount) || 0);
          }, 0),
        0)
    : matchingTransactions
        .filter((transaction) => transaction.transactionType === "Income")
        .reduce((sum, transaction) => sum + (Number(transaction.amount) || 0), 0);
  const filteredExpenses = filters.itemName !== "all" || filters.itemCategory !== "all"
    ? matchingTransactions
        .filter((transaction) => transaction.transactionType === "Expense")
        .reduce((sum, transaction) =>
          sum + (transaction.lineItems || []).reduce((itemSum, item) => {
            const matchesName =
              filters.itemName === "all" || item.name === filters.itemName;
            const matchesCategory =
              filters.itemCategory === "all" || item.category === filters.itemCategory;
            if (!matchesName || !matchesCategory) return itemSum;
            return itemSum +
              (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0) -
              (Number(item.discount) || 0);
          }, 0),
        0)
    : matchingTransactions
        .filter((transaction) => transaction.transactionType === "Expense")
        .reduce((sum, transaction) => sum + (Number(transaction.amount) || 0), 0);

  if (loading) return <p>Loading transactions...</p>;

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>{limit ? "Recent Transactions" : "All Transactions"}</h2>
        {limit && (
          <Link className="view-all-link" to="/transactions">
            View all
          </Link>
        )}
      </div>

      {!limit && (
      <div className="transaction-filters">
        <div className="field">
          <label>Date range</label>
          <select name="datePreset" value={filters.datePreset} onChange={handleFilterChange}>
            <option value="all">All time</option>
            <option value="7">Past 7 days</option>
            <option value="30">Past month</option>
            <option value="custom">Custom dates</option>
          </select>
        </div>

        {filters.datePreset === "custom" && (
          <>
            <div className="field">
              <label>From</label>
              <input type="date" name="startDate" value={filters.startDate} onChange={handleFilterChange} />
            </div>
            <div className="field">
              <label>To</label>
              <input type="date" name="endDate" value={filters.endDate} onChange={handleFilterChange} />
            </div>
          </>
        )}

        <div className="field">
          <label>Transaction type</label>
          <select name="transactionType" value={filters.transactionType} onChange={handleFilterChange}>
            <option value="all">All types</option>
            <option value="Expense">Expense</option>
            <option value="Income">Income</option>
          </select>
        </div>

        <div className="field">
          <label>Category</label>
          <select name="category" value={filters.category} onChange={handleFilterChange}>
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Merchant</label>
          <select name="merchant" value={filters.merchant} onChange={handleFilterChange}>
            <option value="all">All merchants</option>
            {merchants.map((merchant) => (
              <option key={merchant} value={merchant}>{merchant}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Product / Item</label>
          <select name="itemName" value={filters.itemName} onChange={handleFilterChange}>
            <option value="all">All items</option>
            {itemNames.map((itemName) => (
              <option key={itemName} value={itemName}>{itemName}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Item category</label>
          <select name="itemCategory" value={filters.itemCategory} onChange={handleFilterChange}>
            <option value="all">All item categories</option>
            {itemCategories.map((itemCategory) => (
              <option key={itemCategory} value={itemCategory}>{itemCategory}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Payment method</label>
          <select name="paymentMethod" value={filters.paymentMethod} onChange={handleFilterChange}>
            <option value="all">All methods</option>
            {paymentMethods.map((method) => (
              <option key={method} value={method}>{method}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Account</label>
          <select name="accountId" value={filters.accountId} onChange={handleFilterChange}>
            <option value="all">All accounts</option>
            {accounts.map((account) => (
              <option key={account.id} value={String(account.id)}>
                {account.bankName} - {account.accountName}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Sort by</label>
          <select
            name="sortBy"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
          >
            <option value="date-desc">Date: newest first</option>
            <option value="date-asc">Date: oldest first</option>
            <option value="amount-desc">Amount: high to low</option>
            <option value="amount-asc">Amount: low to high</option>
            <option value="merchant-asc">Merchant: A to Z</option>
            <option value="category-asc">Category: A to Z</option>
          </select>
        </div>

        <button type="button" className="secondary-button reset-filters" onClick={resetFilters}>
          Reset filters
        </button>
      </div>
      )}

      {filteredTransactions.length === 0 ? (
        <p>No transactions match these filters.</p>
      ) : (
        <>
        <div className="table-wrap">
        <table className="transaction-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Category</th>
              <th>Merchant</th>
              <th>Payment Method</th>
              <th>Account</th>
              <th>Store Items</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredTransactions.map((transaction) => (
              <tr key={transaction.id}>
                <td>{formatTransactionDate(transaction.transactionDate)}</td>
                <td>{transaction.transactionType}</td>
                <td>
                  {transaction.category ? (
                    <button
                      type="button"
                      className="filter-link"
                      onClick={() => filterBy("category", transaction.category)}
                    >
                      {transaction.category}
                    </button>
                  ) : "-"}
                </td>
                <td>
                  {transaction.merchant ? (
                    <button
                      type="button"
                      className="filter-link"
                      onClick={() => filterBy("merchant", transaction.merchant)}
                    >
                      {transaction.merchant}
                    </button>
                  ) : "-"}
                </td>
                <td>{transaction.paymentMethod}</td>
                <td>
                  {transaction.account
                    ? `${transaction.account.bankName} - ${transaction.account.accountName}`
                    : "Not assigned"}
                </td>
                <td className="store-items-cell">
                  {(transaction.lineItems || []).length > 0 ? (
                    <div className="store-items-list">
                      {transaction.lineItems.map((item) => (
                        <div className="store-item" key={item.id}>
                          <div>
                            <button
                              type="button"
                              className="filter-link"
                              onClick={() => filterBy("itemName", item.name)}
                            >
                              <strong>{item.name}</strong>
                            </button>
                            {item.category && (
                              <button
                                type="button"
                                className="filter-link"
                                onClick={() => filterBy("itemCategory", item.category)}
                              >
                                · {item.category}
                              </button>
                            )}
                          </div>
                          <span>
                            Qty {item.quantity}
                            {item.grams != null && ` · ${item.grams} g`}
                            {" · "}₹{item.unitPrice} each
                            {Number(item.discount) > 0 && ` · ₹${item.discount} off`}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    "-"
                  )}
                </td>
                <td>₹{transaction.amount}</td>
                <td className="transaction-actions">
                  <button type="button" onClick={() => handleEdit(transaction)}>
                    Edit
                  </button>

                  <button type="button" className="delete-button" onClick={() => handleDelete(transaction.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        {!limit && (
          <div className="filtered-total-summary">
            <div>
              <span>Filtered transactions</span>
              <strong>{matchingTransactions.length}</strong>
            </div>
            <div>
              <span>Total income</span>
              <strong className="income-total">
                ₹{filteredIncome.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
              </strong>
            </div>
            <div>
              <span>Total expenses</span>
              <strong className="expense-total">
                ₹{filteredExpenses.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
              </strong>
            </div>
            <div>
              <span>Net total</span>
              <strong>
                ₹{(filteredIncome - filteredExpenses).toLocaleString("en-IN", {
                  maximumFractionDigits: 2,
                })}
              </strong>
            </div>
          </div>
        )}
        </>
      )}

      {editingId !== null && (
        <div id="edit-transaction" className="edit-transaction-panel">
          <h2>Edit Transaction</h2>

          <form onSubmit={handleUpdate}>
            <div className="field full store-purchase-toggle">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={isStorePurchase}
                  onChange={(event) => setIsStorePurchase(event.target.checked)}
                />
                Store purchase
              </label>
            </div>
            {isStorePurchase ? (
              <>
                <label>Calculated Amount</label>
                <input
                  type="number"
                  value={(
                    (editData.lineItems || []).reduce(
                      (sum, item) =>
                        sum +
                        (Number(item.quantity) || 0) *
                          (Number(item.unitPrice) || 0) -
                        (Number(item.discount) || 0),
                      0
                    ) - (Number(editData.discount) || 0)
                  ).toFixed(2)}
                  readOnly
                />
              </>
            ) : (
              <>
                <label>Amount</label>
                <input
                  type="number"
                  name="amount"
                  value={editData.amount}
                  onChange={handleChange}
                  required
                  min="0.01"
                  step="0.01"
                />
              </>
            )}

            <label>Type</label>
            <select
              name="transactionType"
              value={editData.transactionType}
              onChange={handleChange}
            >
              <option value="Expense">Expense</option>
              <option value="Income">Income</option>
            </select>

            <label>Category</label>
            <input
              name="category"
              value={editData.category}
              onChange={handleChange}
              required
            />

            <label>Date</label>
            <input
              type="date"
              name="transactionDate"
              value={editData.transactionDate}
              onChange={handleChange}
              required
            />

            <label>Merchant</label>
            <input
              name="merchant"
              value={editData.merchant}
              onChange={handleChange}
            />

            <label>Payment Method</label>
            <select
              name="paymentMethod"
              value={editData.paymentMethod}
              onChange={handleChange}
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Credit Card">Credit Card</option>
              <option value="Debit Card">Debit Card</option>
            </select>

            <label>Notes</label>
            <textarea
              name="notes"
              value={editData.notes}
              onChange={handleChange}
            />

            {isStorePurchase && <div className="field full line-items-section">
              <div className="line-items-header">
                <label>Items</label>
                <button type="button" className="secondary-button" onClick={addEditLineItem}>
                  Add Item
                </button>
              </div>
              {(editData.lineItems || []).map((item, index) => (
                <div className="line-item-row" key={index}>
                  <input
                    name="name"
                    value={item.name}
                    onChange={(event) => handleEditLineItemChange(index, event)}
                    required
                    placeholder="Item name"
                  />
                  <input
                    name="quantity"
                    type="number"
                    min="0.001"
                    step="0.001"
                    value={item.quantity}
                    onChange={(event) => handleEditLineItemChange(index, event)}
                    required
                  />
                  <input
                    name="grams"
                    type="number"
                    min="0"
                    step="0.1"
                    value={item.grams}
                    onChange={(event) => handleEditLineItemChange(index, event)}
                    placeholder="Grams"
                    title="Optional weight in grams"
                    aria-label="Optional grams"
                  />
                  <input
                    name="unitPrice"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(event) => handleEditLineItemChange(index, event)}
                    required
                    placeholder="Original price (each)"
                  />
                  <input
                    name="discount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.discount}
                    onChange={(event) => handleEditLineItemChange(index, event)}
                    placeholder="Discount"
                  />
                  <input
                    name="category"
                    value={item.category}
                    onChange={(event) => handleEditLineItemChange(index, event)}
                    placeholder="Item category"
                  />
                  {(editData.lineItems || []).length > 1 && (
                    <button
                      type="button"
                      className="remove-button"
                      onClick={() => removeEditLineItem(index)}
                    >
                      Remove
                    </button>
                  )}
                  <div className="line-item-calculation" aria-live="polite">
                    <span>Original: ₹{(
                      (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0)
                    ).toFixed(2)}</span>
                    <span>Discount: ₹{(Number(item.discount) || 0).toFixed(2)}</span>
                    <strong>
                      After discount: ₹{Math.max(
                        0,
                        (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0) -
                          (Number(item.discount) || 0)
                      ).toFixed(2)}
                    </strong>
                  </div>
                </div>
              ))}
              <div className="discount-row">
                <label htmlFor="editOverallDiscount">Overall discount</label>
                <input
                  id="editOverallDiscount"
                  name="discount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={editData.discount}
                  onChange={handleChange}
                  placeholder="Overall discount"
                />
              </div>
            </div>}

            <label>Account</label>
            <select
              name="accountId"
              value={editData.accountId}
              onChange={handleChange}
              required
            >
              <option value="">Select Account</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.bankName} - {account.accountName}
                </option>
              ))}
            </select>

            <button type="submit">Save Changes</button>

            <button
              type="button"
              onClick={() => setEditingId(null)}
            >
              Cancel
            </button>
          </form>
        </div>
      )}
    </section>
  );
}

export default TransactionList;
