
import AddTransaction from "./pages/AddTransaction";
import TransactionList from "./pages/TransactionList";
import BalanceSummary from "./pages/BalanceSummary";
import AccountManager from "./pages/AccountManager";
import TransferForm from "./pages/TransferForm";
import MonthlyReport from "./pages/MonthlyReport";
import RecurringTransactions from "./pages/RecurringTransactions";
import { useState } from "react";
import {
  ArrowLeftRight,
  BarChart3,
  Landmark,
  LayoutDashboard,
  Plus,
  ReceiptText,
  RotateCw,
  WalletCards,
} from "lucide-react";
import { NavLink, Route, Routes } from "react-router-dom";
import "./App.css";

function App() {
  const [quickAction, setQuickAction] = useState("transaction");

  return (
    <div className="dashboard">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <WalletCards size={24} strokeWidth={2.2} />
          </div>
          <div>
            <h1>Personal Finance</h1>
            <p>Control every rupee, simply.</p>
          </div>
        </div>
        <nav className="app-nav" aria-label="Main navigation">
          <NavLink to="/" end>
            <LayoutDashboard size={17} />
            Dashboard
          </NavLink>
          <NavLink to="/transactions">
            <ReceiptText size={17} />
            Transactions
          </NavLink>
          <NavLink to="/reports">
            <BarChart3 size={17} />
            Monthly Reports
          </NavLink>
          <NavLink to="/recurring">
            <RotateCw size={17} />
            Recurring
          </NavLink>
          <NavLink to="/accounts">
            <Landmark size={17} />
            Accounts
          </NavLink>
        </nav>
      </header>

      <Routes>
        <Route
          path="/"
          element={
            <>
              <BalanceSummary />
              <section className="quick-actions panel">
                <div className="quick-actions-header">
                  <div>
                    <p className="section-eyebrow">Quick entry</p>
                    <h2>Record Money</h2>
                  </div>
                  <div className="quick-action-switch" role="group" aria-label="Choose action">
                    <span
                      className={`quick-action-indicator ${
                        quickAction === "transfer" ? "right" : ""
                      }`}
                    />
                    <button
                      type="button"
                      className={quickAction === "transaction" ? "active" : ""}
                      onClick={() => setQuickAction("transaction")}
                    >
                      <Plus size={17} />
                      Add transaction
                    </button>
                    <button
                      type="button"
                      className={quickAction === "transfer" ? "active" : ""}
                      onClick={() => setQuickAction("transfer")}
                    >
                      <ArrowLeftRight size={17} />
                      Transfer
                    </button>
                  </div>
                </div>
                <div className="quick-action-content" key={quickAction}>
                  {quickAction === "transaction" ? (
                    <AddTransaction />
                  ) : (
                    <TransferForm />
                  )}
                </div>
              </section>
              <TransactionList limit={5} />
            </>
          }
        />
        <Route path="/transactions" element={<TransactionList />} />
        <Route path="/reports" element={<MonthlyReport />} />
        <Route path="/recurring" element={<RecurringTransactions />} />
        <Route path="/accounts" element={<AccountManager />} />
      </Routes>
    </div>
  );
}

export default App;
