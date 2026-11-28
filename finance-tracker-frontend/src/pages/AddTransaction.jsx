
import { useEffect, useState } from "react";
import api from "../services/api";

function AddTransaction() {
  const [accounts, setAccounts] = useState([]);
  const [isStorePurchase, setIsStorePurchase] = useState(false);
  const [lineItems, setLineItems] = useState([
    { name: "", quantity: "1", grams: "", unitPrice: "", discount: "0", category: "" },
  ]);
  const [overallDiscount, setOverallDiscount] = useState("0");

  const [formData, setFormData] = useState({
    amount: "",
    transactionType: "Expense",
    category: "",
    transactionDate: new Date().toISOString().split("T")[0],
    merchant: "",
    paymentMethod: "UPI",
    notes: "",
    accountId: "",
  });

  useEffect(() => {
    async function fetchAccounts() {
      try {
        const response = await api.get("/accounts");
        setAccounts(response.data);
      } catch (error) {
        console.error("Error fetching accounts:", error);
      }
    }

    fetchAccounts();
    window.addEventListener("finance-tracker:changed", fetchAccounts);
    return () =>
      window.removeEventListener("finance-tracker:changed", fetchAccounts);
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleLineItemChange(index, event) {
    const { name, value } = event.target;
    setLineItems((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [name]: value } : item
      )
    );
  }

  function addLineItem() {
    setLineItems((previous) => [
      ...previous,
      { name: "", quantity: "1", grams: "", unitPrice: "", discount: "0", category: "" },
    ]);
  }

  function removeLineItem(index) {
    setLineItems((previous) => previous.filter((_, itemIndex) => itemIndex !== index));
  }

  const subtotal = lineItems.reduce((sum, item) => {
    const quantity = Number(item.quantity) || 0;
    const unitPrice = Number(item.unitPrice) || 0;
    const discount = Number(item.discount) || 0;
    return sum + quantity * unitPrice - discount;
  }, 0);
  const amount = Math.max(0, subtotal - (Number(overallDiscount) || 0));

  async function handleSubmit(event) {
    event.preventDefault();

    const selectedAccount = accounts.find(
      (account) => String(account.id) === String(formData.accountId)
    );
    if (
      selectedAccount?.accountType === "Credit Card" &&
      formData.transactionType !== "Expense"
    ) {
      alert("Credit card purchases must be recorded as expenses");
      return;
    }

    try {
      await api.post("/transactions", {
        ...formData,
        amount: isStorePurchase ? amount : Number(formData.amount),
        discount: isStorePurchase ? (Number(overallDiscount) || 0) : 0,
        lineItems: isStorePurchase
          ? lineItems.map((item) => ({
              name: item.name,
              quantity: Number(item.quantity),
              grams: item.grams === "" ? null : Number(item.grams),
              unitPrice: Number(item.unitPrice),
              discount: Number(item.discount) || 0,
              category: item.category,
            }))
          : [],
        accountId: Number(formData.accountId),
      });

      window.dispatchEvent(new Event("finance-tracker:changed"));
      alert("Transaction added successfully!");

      setFormData((previous) => ({
        ...previous,
        category: "",
        merchant: "",
        notes: "",
      }));
      setLineItems([
        { name: "", quantity: "1", grams: "", unitPrice: "", discount: "0", category: "" },
      ]);
      setOverallDiscount("0");
      setIsStorePurchase(false);
    } catch (error) {
      console.error(error);
      alert("Failed to add transaction. Check the console.");
    }
  }

  return (
    <section className="panel">
      <div className="panel-header"><h2>Add Transaction</h2></div>

      <form onSubmit={handleSubmit}>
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
          <div className="field">
            <label>Calculated Amount</label>
            <input type="number" value={amount.toFixed(2)} readOnly />
          </div>
        ) : (
          <div className="field">
            <label>Amount</label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              required
              min="0.01"
              step="0.01"
              placeholder="0.00"
            />
          </div>
        )}
        <div className="field">
          <label>Transaction Type</label>
          <select name="transactionType" value={formData.transactionType} onChange={handleChange}>
            <option value="Expense">Expense</option>
            <option value="Income">Income</option>
          </select>
        </div>
        <div className="field">
          <label>Category</label>
          <input type="text" name="category" value={formData.category} onChange={handleChange} required placeholder="e.g. Food" />
        </div>
        <div className="field">
          <label>Date</label>
          <input type="date" name="transactionDate" value={formData.transactionDate} onChange={handleChange} required />
        </div>
        <div className="field">
          <label>Merchant</label>
          <input type="text" name="merchant" value={formData.merchant} onChange={handleChange} placeholder="Merchant or payee" />
        </div>
        <div className="field">
          <label>Payment Method</label>
          <select name="paymentMethod" value={formData.paymentMethod} onChange={handleChange}>
            <option value="UPI">UPI</option>
            <option value="Cash">Cash</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Credit Card">Credit Card</option>
            <option value="Debit Card">Debit Card</option>
          </select>
        </div>
        <div className="field full">
          <label>Account</label>
          <select name="accountId" value={formData.accountId} onChange={handleChange} required>
            <option value="">Select Account</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.bankName} - {account.accountName}
              </option>
            ))}
          </select>
        </div>
        <div className="field full">
          <label>Notes</label>
          <textarea name="notes" value={formData.notes} onChange={handleChange} placeholder="Optional details" />
        </div>
        {isStorePurchase && <div className="field full line-items-section">
          <div className="line-items-header">
            <label>Items</label>
            <button type="button" className="secondary-button" onClick={addLineItem}>Add Item</button>
          </div>
          {lineItems.map((item, index) => (
            <div className="line-item-row" key={index}>
              <input
                name="name"
                value={item.name}
                onChange={(event) => handleLineItemChange(index, event)}
                required
                placeholder="Item name"
              />
              <input
                name="quantity"
                type="number"
                min="0.001"
                step="0.001"
                value={item.quantity}
                onChange={(event) => handleLineItemChange(index, event)}
                required
                placeholder="Qty"
              />
              <input
                name="grams"
                type="number"
                min="0"
                step="0.1"
                value={item.grams}
                onChange={(event) => handleLineItemChange(index, event)}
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
                onChange={(event) => handleLineItemChange(index, event)}
                required
                placeholder="Original price (each)"
              />
              <input
                name="discount"
                type="number"
                min="0"
                step="0.01"
                value={item.discount}
                onChange={(event) => handleLineItemChange(index, event)}
                placeholder="Discount"
              />
              <input
                name="category"
                value={item.category}
                onChange={(event) => handleLineItemChange(index, event)}
                placeholder="Item category"
              />
              {lineItems.length > 1 && (
                <button type="button" className="remove-button" onClick={() => removeLineItem(index)}>Remove</button>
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
            <label htmlFor="overallDiscount">Overall discount</label>
            <input
              id="overallDiscount"
              type="number"
              min="0"
              step="0.01"
              value={overallDiscount}
              onChange={(event) => setOverallDiscount(event.target.value)}
              placeholder="Overall discount"
            />
          </div>
        </div>}
        <div className="field full"><button type="submit">Add Transaction</button></div>
      </form>
    </section>
  );
}

export default AddTransaction;
