
import { useEffect, useState } from "react";
import api from "../services/api";
import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";

function BalanceSummary() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    async function fetchSummary() {
      try {
        const response = await api.get("/accounts/summary");
        setSummary(response.data);
      } catch (error) {
        console.error("Error fetching balance summary:", error);
      }
    }

    fetchSummary();

    window.addEventListener("finance-tracker:changed", fetchSummary);
    return () =>
      window.removeEventListener("finance-tracker:changed", fetchSummary);
  }, []);

  if (!summary) {
    return <p>Loading balances...</p>;
  }

  return (
    <>
      <section className="summary-grid">
        <div className="metric-card">
          <div>
            <p>Total Balance</p>
            <h3>₹{Number(summary.totalCurrentBalance).toLocaleString("en-IN")}</h3>
          </div>
          <div className="metric-icon"><Wallet size={22} /></div>
        </div>
        <div className="metric-card income">
          <div>
            <p>Total Income</p>
            <h3>₹{Number(summary.totalIncome).toLocaleString("en-IN")}</h3>
          </div>
          <div className="metric-icon"><ArrowDownLeft size={22} /></div>
        </div>
        <div className="metric-card expense">
          <div>
            <p>Total Expenses</p>
            <h3>₹{Number(summary.totalExpenses).toLocaleString("en-IN")}</h3>
          </div>
          <div className="metric-icon"><ArrowUpRight size={22} /></div>
        </div>
      </section>

      <section className="panel" style={{ marginBottom: "18px" }}>
        <div className="panel-header">
          <h2>Account Balances</h2>
        </div>
        <div className="account-balances">
          {summary.accounts.map((account) => (
            <div className="account-balance" key={account.accountId}>
              <h4>{account.accountName}</h4>
              <p>
                {account.accountType === "Credit Card" ? "Outstanding " : ""}
                ₹{Number(account.currentBalance).toLocaleString("en-IN")}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export default BalanceSummary;
