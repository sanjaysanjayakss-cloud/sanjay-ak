"use client";

import { useExpenses } from "@/lib/expense-context";
import { formatCurrency, getCurrentMonth, getMonthName } from "@/lib/store";
import { Header } from "@/components/dashboard/header";
import { StatCard } from "@/components/dashboard/stat-card";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { ExpensePieChart } from "@/components/dashboard/expense-chart";
import { MonthlyChart } from "@/components/dashboard/monthly-chart";
import { DollarSign, TrendingUp, TrendingDown, Wallet } from "lucide-react";

export default function DashboardPage() {
  const { getTotalIncome, getTotalExpenses, getBalance } = useExpenses();
  const currentMonth = getCurrentMonth();
  const previousMonth = (() => {
    const date = new Date();
    date.setMonth(date.getMonth() - 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  })();

  const currentIncome = getTotalIncome(currentMonth);
  const currentExpenses = getTotalExpenses(currentMonth);
  const currentBalance = getBalance(currentMonth);
  const totalBalance = getBalance();

  const previousIncome = getTotalIncome(previousMonth);
  const previousExpenses = getTotalExpenses(previousMonth);

  const incomeChange = previousIncome > 0 
    ? Math.round(((currentIncome - previousIncome) / previousIncome) * 100)
    : 0;
  const expenseChange = previousExpenses > 0
    ? Math.round(((currentExpenses - previousExpenses) / previousExpenses) * 100)
    : 0;

  return (
    <div className="flex flex-col">
      <Header
        title="Dashboard"
        description={`Financial overview for ${getMonthName(currentMonth)}`}
      />

      <div className="flex-1 p-4 lg:p-6">
        {/* Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Balance"
            value={formatCurrency(totalBalance)}
            description="All time balance"
            icon={Wallet}
            iconClassName="bg-primary/10 text-primary"
          />
          <StatCard
            title="Monthly Income"
            value={formatCurrency(currentIncome)}
            description="from last month"
            icon={TrendingUp}
            trend={previousIncome > 0 ? { value: Math.abs(incomeChange), isPositive: incomeChange >= 0 } : undefined}
            iconClassName="bg-primary/10 text-primary"
          />
          <StatCard
            title="Monthly Expenses"
            value={formatCurrency(currentExpenses)}
            description="from last month"
            icon={TrendingDown}
            trend={previousExpenses > 0 ? { value: Math.abs(expenseChange), isPositive: expenseChange <= 0 } : undefined}
            iconClassName="bg-destructive/10 text-destructive"
          />
          <StatCard
            title="Monthly Balance"
            value={formatCurrency(currentBalance)}
            description="This month remaining"
            icon={DollarSign}
            iconClassName={currentBalance >= 0 ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}
          />
        </div>

        {/* Charts Row */}
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <MonthlyChart />
          <ExpensePieChart />
        </div>

        {/* Recent Transactions */}
        <div className="mt-6">
          <RecentTransactions />
        </div>
      </div>
    </div>
  );
}
