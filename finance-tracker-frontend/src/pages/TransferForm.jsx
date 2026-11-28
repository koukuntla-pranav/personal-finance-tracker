import { useEffect, useState } from "react";
import api from "../services/api";

function TransferForm() {
  const [accounts, setAccounts] = useState([]);
  const [formData, setFormData] = useState({
    sourceAccountId: "",
    destinationAccountId: "",
    amount: "",
    transferDate: new Date().toISOString().split("T")[0],
    notes: "",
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
    setFormData((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (formData.sourceAccountId === formData.destinationAccountId) {
      alert("Source and destination accounts must be different");
      return;
    }

    try {
      await api.post("/transfers", {
        ...formData,
        sourceAccountId: Number(formData.sourceAccountId),
        destinationAccountId: Number(formData.destinationAccountId),
        amount: Number(formData.amount),
      });
      window.dispatchEvent(new Event("finance-tracker:changed"));
      setFormData((previous) => ({
        ...previous,
        sourceAccountId: "",
        destinationAccountId: "",
        amount: "",
        notes: "",
      }));
      alert("Transfer completed successfully");
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.error || "Could not create transfer");
    }
  }

  return (
    <section className="panel" style={{ marginBottom: "18px" }}>
      <div className="panel-header"><h2>Account Transfer</h2></div>
      <form onSubmit={handleSubmit}>
        <div className="field full">
          <label>From Account</label>
          <select name="sourceAccountId" value={formData.sourceAccountId} onChange={handleChange} required>
            <option value="">Select source account</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>{account.bankName} - {account.accountName}</option>
            ))}
          </select>
        </div>
        <div className="field full">
          <label>To Account</label>
          <select name="destinationAccountId" value={formData.destinationAccountId} onChange={handleChange} required>
            <option value="">Select destination account</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>{account.bankName} - {account.accountName}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Amount</label>
          <input type="number" name="amount" value={formData.amount} onChange={handleChange} required min="0.01" step="0.01" placeholder="0.00" />
        </div>
        <div className="field">
          <label>Date</label>
          <input type="date" name="transferDate" value={formData.transferDate} onChange={handleChange} required />
        </div>
        <div className="field full">
          <label>Notes</label>
          <textarea name="notes" value={formData.notes} onChange={handleChange} placeholder="Optional details" />
        </div>
        <div className="field full"><button type="submit">Transfer Money</button></div>
      </form>
    </section>
  );
}

export default TransferForm;
