import { useEffect, useState } from "react";
import { RotateCw, Zap } from "lucide-react";
import api from "../services/api";

const emptyForm = {
  name: "",
  amount: "",
  transactionType: "Expense",
  category: "",
  merchant: "",
  paymentMethod: "UPI",
  accountId: "",
  frequency: "Monthly",
  nextDueDate: new Date().toISOString().split("T")[0],
  active: true,
  notes: "",
};

const presets = [
  { label: "Water", category: "Utilities", merchant: "Water delivery", frequency: "Monthly" },
  { label: "Sips", category: "Food", merchant: "Sips", frequency: "Monthly" },
  { label: "Autopay", category: "Bills", merchant: "Autopay", frequency: "Monthly" },
];

function RecurringTransactions() {
  const [recurring, setRecurring] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    try {
      const [recurringResponse, accountResponse] = await Promise.all([
        api.get("/recurring"),
        api.get("/accounts"),
      ]);
      setRecurring(recurringResponse.data);
      setAccounts(accountResponse.data);
    } catch (error) {
      console.error("Error loading recurring transactions:", error);
      alert("Could not load recurring transactions");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function fetchInitialData() {
      try {
        const [recurringResponse, accountResponse] = await Promise.all([
          api.get("/recurring"),
          api.get("/accounts"),
        ]);
        setRecurring(recurringResponse.data);
        setAccounts(accountResponse.data);
      } catch (error) {
        console.error("Error loading recurring transactions:", error);
        alert("Could not load recurring transactions");
      } finally {
        setLoading(false);
      }
    }

    fetchInitialData();
  }, []);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function applyPreset(preset) {
    setEditingId(null);
    setFormData((previous) => ({
      ...emptyForm,
      name: preset.label,
      category: preset.category,
      merchant: preset.merchant,
      frequency: preset.frequency,
      accountId: previous.accountId,
    }));
  }

  function handleEdit(item) {
    setEditingId(item.id);
    setFormData({
      name: item.name,
      amount: item.amount,
      transactionType: item.transactionType,
      category: item.category,
      merchant: item.merchant || "",
      paymentMethod: item.paymentMethod,
      accountId: String(item.account?.id || ""),
      frequency: item.frequency,
      nextDueDate: item.nextDueDate,
      active: item.active,
      notes: item.notes || "",
    });
  }

  function resetForm() {
    setEditingId(null);
    setFormData(emptyForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      const payload = {
        ...formData,
        amount: Number(formData.amount),
        accountId: Number(formData.accountId),
      };

      if (editingId) {
        await api.put(`/recurring/${editingId}`, payload);
      } else {
        await api.post("/recurring", payload);
      }

      resetForm();
      await loadData();
      window.dispatchEvent(new Event("finance-tracker:changed"));
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.error || "Could not save recurring transaction");
    }
  }

  async function recordNow(item) {
    try {
      await api.post(`/recurring/${item.id}/record`);
      await loadData();
      window.dispatchEvent(new Event("finance-tracker:changed"));
      alert(`${item.name} recorded as a transaction`);
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.error || "Could not record transaction");
    }
  }

  async function deleteRecurring(item) {
    if (!window.confirm(`Remove the recurring ${item.name} payment?`)) return;
    try {
      await api.delete(`/recurring/${item.id}`);
      await loadData();
    } catch (error) {
      console.error(error);
      alert("Could not remove recurring transaction");
    }
  }

  if (loading) return <p>Loading recurring payments...</p>;

  return (
    <main className="recurring-layout">
      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="section-eyebrow">Repeat payments</p>
            <h2>{editingId ? "Edit Recurring Payment" : "Add Recurring Payment"}</h2>
          </div>
        </div>

        <div className="recurring-presets">
          {presets.map((preset) => (
            <button
              type="button"
              className="preset-button"
              key={preset.label}
              onClick={() => applyPreset(preset)}
            >
              <Zap size={16} />
              {preset.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="field full">
            <label>Name</label>
            <input name="name" value={formData.name} onChange={handleChange} required placeholder="Water, Internet, SIP..." />
          </div>
          <div className="field">
            <label>Amount</label>
            <input name="amount" type="number" value={formData.amount} onChange={handleChange} required min="0.01" step="0.01" />
          </div>
          <div className="field">
            <label>Type</label>
            <select name="transactionType" value={formData.transactionType} onChange={handleChange}>
              <option value="Expense">Expense</option>
              <option value="Income">Income</option>
            </select>
          </div>
          <div className="field">
            <label>Category</label>
            <input name="category" value={formData.category} onChange={handleChange} required placeholder="Utilities" />
          </div>
          <div className="field">
            <label>Merchant</label>
            <input name="merchant" value={formData.merchant} onChange={handleChange} placeholder="Payee" />
          </div>
          <div className="field">
            <label>Payment method</label>
            <select name="paymentMethod" value={formData.paymentMethod} onChange={handleChange}>
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Credit Card">Credit Card</option>
              <option value="Debit Card">Debit Card</option>
              <option value="Autopay">Autopay</option>
            </select>
          </div>
          <div className="field">
            <label>Account</label>
            <select name="accountId" value={formData.accountId} onChange={handleChange} required>
              <option value="">Select account</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.bankName} - {account.accountName}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Frequency</label>
            <select name="frequency" value={formData.frequency} onChange={handleChange}>
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Yearly">Yearly</option>
            </select>
          </div>
          <div className="field">
            <label>Next due date</label>
            <input name="nextDueDate" type="date" value={formData.nextDueDate} onChange={handleChange} required />
          </div>
          <div className="field full">
            <label className="toggle-label">
              <input name="active" type="checkbox" checked={formData.active} onChange={handleChange} />
              Active
            </label>
          </div>
          <div className="field full">
            <label>Notes</label>
            <textarea name="notes" value={formData.notes} onChange={handleChange} placeholder="Optional details" />
          </div>
          <div className="field full recurring-form-actions">
            <button type="submit">{editingId ? "Save Changes" : "Add Recurring Payment"}</button>
            {editingId && (
              <button type="button" className="secondary-button" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel recurring-list-panel">
        <div className="panel-header">
          <div>
            <p className="section-eyebrow">Saved schedule</p>
            <h2>Recurring Payments</h2>
          </div>
        </div>

        {recurring.length === 0 ? (
          <p>No recurring payments yet.</p>
        ) : (
          <div className="recurring-list">
            {recurring.map((item) => (
              <article className={`recurring-card ${item.active ? "" : "paused"}`} key={item.id}>
                <div className="recurring-card-heading">
                  <div className="recurring-icon"><RotateCw size={18} /></div>
                  <div>
                    <h3>{item.name}</h3>
                    <p>{item.frequency} · Next: {item.nextDueDate}</p>
                  </div>
                  <strong className={item.transactionType === "Expense" ? "expense-text" : "income-text"}>
                    {item.transactionType === "Expense" ? "-" : "+"}₹{Number(item.amount).toLocaleString("en-IN")}
                  </strong>
                </div>
                <p className="recurring-meta">
                  {item.category} · {item.account?.accountName || "No account"}
                  {!item.active && " · Paused"}
                </p>
                <div className="recurring-actions">
                  <button type="button" onClick={() => recordNow(item)} disabled={!item.active}>
                    Record now
                  </button>
                  <button type="button" className="secondary-button" onClick={() => handleEdit(item)}>
                    Edit
                  </button>
                  <button type="button" className="remove-button" onClick={() => deleteRecurring(item)}>
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default RecurringTransactions;
