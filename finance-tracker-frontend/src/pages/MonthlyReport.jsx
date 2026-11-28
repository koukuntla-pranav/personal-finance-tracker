import { useEffect, useMemo, useState } from "react";
import { BarChart3 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../services/api";

const formatCurrency = (amount) =>
  `₹${Number(amount).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const CATEGORY_COLORS = [
  "#3979f6",
  "#20a47e",
  "#f06464",
  "#f7b84b",
  "#845ec2",
  "#00b4d8",
  "#ff8066",
  "#9b7ede",
];

function MonthlyReport() {
  const [transactions, setTransactions] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [categoryChartType, setCategoryChartType] = useState("pie");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTransactions() {
      try {
        const response = await api.get("/transactions");
        setTransactions(response.data);
      } catch (error) {
        console.error("Error fetching monthly report:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchTransactions();
    window.addEventListener("finance-tracker:changed", fetchTransactions);
    return () =>
      window.removeEventListener("finance-tracker:changed", fetchTransactions);
  }, []);

  const monthRows = useMemo(() => {
    const totals = new Map();

    transactions.forEach((transaction) => {
      const date = transaction.transactionDate;
      if (!date) return;

      const monthKey = String(date).slice(0, 7);
      if (!totals.has(monthKey)) {
        totals.set(monthKey, { month: monthKey, income: 0, expenses: 0 });
      }

      const row = totals.get(monthKey);
      const amount = Number(transaction.amount) || 0;
      if (transaction.transactionType === "Income") {
        row.income += amount;
      } else if (transaction.transactionType === "Expense") {
        row.expenses += amount;
      }
    });

    return [...totals.values()].sort((a, b) => b.month.localeCompare(a.month));
  }, [transactions]);

  const availableMonths = monthRows.map((row) => row.month);
  const filteredTransactions =
    selectedMonth === "all"
      ? transactions
      : transactions.filter(
          (transaction) =>
            String(transaction.transactionDate).slice(0, 7) === selectedMonth
        );

  const expenses = filteredTransactions
    .filter((transaction) => transaction.transactionType === "Expense")
    .reduce((sum, transaction) => sum + (Number(transaction.amount) || 0), 0);
  const income = filteredTransactions
    .filter((transaction) => transaction.transactionType === "Income")
    .reduce((sum, transaction) => sum + (Number(transaction.amount) || 0), 0);

  const categoryRows = useMemo(() => {
    const totals = new Map();

    filteredTransactions
      .filter((transaction) => transaction.transactionType === "Expense")
      .forEach((transaction) => {
        const category = transaction.category || "Uncategorized";
        totals.set(
          category,
          (totals.get(category) || 0) + (Number(transaction.amount) || 0)
        );
      });

    return [...totals.entries()]
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredTransactions]);

  if (loading) {
    return <p>Loading monthly report...</p>;
  }

  return (
    <section className="panel monthly-report">
      <div className="panel-header">
        <div>
          <p className="section-eyebrow">Monthwise overview</p>
          <h2>Monthly Report</h2>
        </div>
        <div className="month-selector">
          <label htmlFor="report-month">Month</label>
          <select
            id="report-month"
            value={selectedMonth}
            onChange={(event) => setSelectedMonth(event.target.value)}
          >
            <option value="all">All months</option>
            {availableMonths.map((month) => (
              <option key={month} value={month}>
                {new Date(`${month}-01T00:00:00`).toLocaleDateString("en-IN", {
                  month: "long",
                  year: "numeric",
                })}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="monthly-metrics">
        <div className="monthly-metric">
          <p>Income</p>
          <h3>{formatCurrency(income)}</h3>
        </div>
        <div className="monthly-metric expense">
          <p>Expenses</p>
          <h3>{formatCurrency(expenses)}</h3>
        </div>
        <div className="monthly-metric">
          <p>Net</p>
          <h3>{formatCurrency(income - expenses)}</h3>
        </div>
      </div>

      {monthRows.length === 0 ? (
        <p>No transactions available for a monthly report.</p>
      ) : (
        <div className="monthly-content">
          <div className="category-breakdown">
            <div className="category-breakdown-header">
              <h3>Expense categories</h3>
              <div className="category-chart-toggle" role="group" aria-label="Category chart style">
                <button
                  type="button"
                  className={categoryChartType === "pie" ? "active" : ""}
                  onClick={() => setCategoryChartType("pie")}
                >
                  Pie
                </button>
                <button
                  type="button"
                  className={categoryChartType === "bar" ? "active" : ""}
                  onClick={() => setCategoryChartType("bar")}
                >
                  Bar
                </button>
              </div>
            </div>
            {categoryRows.length === 0 ? (
              <p>No expenses for this period.</p>
            ) : categoryChartType === "pie" ? (
              <div className="category-pie-layout">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryRows}
                      dataKey="amount"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={72}
                      outerRadius={112}
                      paddingAngle={2}
                    >
                      {categoryRows.map((row, index) => (
                        <Cell
                          key={row.category}
                          fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="category-pie-list">
                  {categoryRows.map((row, index) => (
                    <div className="category-pie-row" key={row.category}>
                      <span
                        className="category-color"
                        style={{ background: CATEGORY_COLORS[index % CATEGORY_COLORS.length] }}
                      />
                      <span>{row.category}</span>
                      <strong>{formatCurrency(row.amount)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="category-list">
                {categoryRows.map((row) => (
                  <div className="category-row" key={row.category}>
                    <div>
                      <span>{row.category}</span>
                      <strong>{formatCurrency(row.amount)}</strong>
                    </div>
                    <div className="category-track">
                      <div
                        className="category-fill"
                        style={{
                          width: `${expenses ? (row.amount / expenses) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="monthly-chart">
            <div className="chart-heading">
              <BarChart3 size={18} />
              <h3>Income vs expenses</h3>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart
                data={[...monthRows].sort((a, b) => a.month.localeCompare(b.month))}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="month"
                  tickFormatter={(month) =>
                    new Date(`${month}-01T00:00:00`).toLocaleDateString("en-IN", {
                      month: "short",
                    })
                  }
                />
                <YAxis tickFormatter={(value) => `₹${value}`} width={70} />
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  labelFormatter={(month) =>
                    new Date(`${month}-01T00:00:00`).toLocaleDateString("en-IN", {
                      month: "long",
                      year: "numeric",
                    })
                  }
                />
                <Legend />
                <Bar dataKey="income" name="Income" fill="#20a47e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#f06464" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </section>
  );
}

export default MonthlyReport;
