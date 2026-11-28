import { useEffect, useState } from "react";
import api from "../services/api";

function AccountManager() {
  const [accounts, setAccounts] = useState([]);
  const [formData, setFormData] = useState({
    bankName: "",
    accountName: "",
    accountType: "Bank",
    accountNumber: "",
    openingBalance: "",
  });

  async function fetchAccounts() {
    const response = await api.get("/accounts");
    setAccounts(response.data);
  }

  useEffect(() => {
    async function loadAccounts() {
      try {
        const response = await api.get("/accounts");
        setAccounts(response.data);
      } catch (error) {
        console.error("Error fetching accounts:", error);
      }
    }

    loadAccounts();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  }

  return (
    <section className="panel">
      <div className="panel-header"><h2>Accounts</h2></div>
      {accounts.length === 0 ? (
        <p>No accounts created yet.</p>
      ) : (
        <ul className="account-list">
          {accounts.map((account) => (
            <li key={account.id}>
              {account.bankName} - {account.accountName} ({account.accountType})
            </li>
          ))}
        </ul>
      )}

      <h3>Add Account</h3>
      <form onSubmit={async (event) => {
        event.preventDefault();
        try {
          await api.post("/accounts", {
            ...formData,
            openingBalance: Number(formData.openingBalance),
          });
          setFormData({
            bankName: "",
            accountName: "",
            accountType: "Bank",
            accountNumber: "",
            openingBalance: "",
          });
          await fetchAccounts();
          window.dispatchEvent(new Event("finance-tracker:changed"));
        } catch (error) {
          console.error(error);
          alert("Could not create account");
        }
      }}>
        <div className="field">
          <label>Bank / Provider</label>
          <input name="bankName" value={formData.bankName} onChange={handleChange} required placeholder="Provider name" />
        </div>
        <div className="field">
          <label>Account Name</label>
          <input name="accountName" value={formData.accountName} onChange={handleChange} required placeholder="Account name" />
        </div>
        <div className="field">
          <label>Account Type</label>
          <select name="accountType" value={formData.accountType} onChange={handleChange}>
            <option value="Bank">Bank</option>
            <option value="Credit Card">Credit Card</option>
            <option value="Wallet">Wallet</option>
          </select>
        </div>
        <div className="field">
          <label>Account Number / Reference</label>
          <input name="accountNumber" value={formData.accountNumber} onChange={handleChange} placeholder="Optional" />
        </div>
        <div className="field full">
          <label>{formData.accountType === "Credit Card" ? "Opening Outstanding Amount" : "Opening Balance"}</label>
          <input type="number" name="openingBalance" value={formData.openingBalance} onChange={handleChange} required min="0" step="0.01" placeholder="0.00" />
        </div>
        <div className="field full"><button type="submit">Add Account</button></div>
      </form>
    </section>
  );
}

export default AccountManager;
