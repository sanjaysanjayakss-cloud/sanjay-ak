"use client";

import { useState } from "react";
import { useExpenses } from "@/lib/expense-context";
import { formatCurrency, formatDate, getCurrentMonth, getMonthName } from "@/lib/store";
import { Header } from "@/components/dashboard/header";
import { ExpensePieChart } from "@/components/dashboard/expense-chart";
import { MonthlyChart } from "@/components/dashboard/monthly-chart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, FileText, FileSpreadsheet } from "lucide-react";

export default function ReportsPage() {
  const { incomes, expenses, getTotalIncome, getTotalExpenses, getBalance, getCategoryById } =
    useExpenses();
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  // Generate last 12 months for selection
  const months = [];
  for (let i = 0; i < 12; i++) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    months.push({
      value: monthStr,
      label: getMonthName(monthStr),
    });
  }

  const monthlyIncome = getTotalIncome(selectedMonth);
  const monthlyExpenses = getTotalExpenses(selectedMonth);
  const monthlyBalance = getBalance(selectedMonth);

  // Filter transactions for selected month
  const monthlyIncomes = incomes.filter((i) => i.date.startsWith(selectedMonth));
  const monthlyExpensesList = expenses.filter((e) => e.date.startsWith(selectedMonth));

  // Combine all transactions for the month
  const allTransactions = [
    ...monthlyIncomes.map((i) => ({
      id: i.id,
      type: "income" as const,
      description: i.source,
      amount: i.amount,
      date: i.date,
      notes: i.notes,
    })),
    ...monthlyExpensesList.map((e) => ({
      id: e.id,
      type: "expense" as const,
      description: getCategoryById(e.categoryId)?.name || "Unknown",
      amount: e.amount,
      date: e.date,
      notes: e.notes,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const exportToCSV = () => {
    const headers = ["Date", "Type", "Description", "Amount", "Notes"];
    const rows = allTransactions.map((t) => [
      t.date,
      t.type,
      t.description,
      t.type === "income" ? t.amount : -t.amount,
      t.notes || "",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `expense-report-${selectedMonth}.csv`;
    link.click();
  };

  const exportToPDF = () => {
    // Create a printable HTML content
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Expense Report - ${getMonthName(selectedMonth)}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; }
          h1 { color: #333; }
          .summary { display: flex; gap: 20px; margin: 20px 0; }
          .summary-item { padding: 15px; background: #f5f5f5; border-radius: 8px; }
          .summary-item h3 { margin: 0; color: #666; font-size: 12px; }
          .summary-item p { margin: 5px 0 0; font-size: 24px; font-weight: bold; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
          th { background: #f5f5f5; }
          .income { color: #10b981; }
          .expense { color: #ef4444; }
        </style>
      </head>
      <body>
        <h1>Expense Report</h1>
        <p>${getMonthName(selectedMonth)}</p>
        <div class="summary">
          <div class="summary-item">
            <h3>Total Income</h3>
            <p class="income">$${monthlyIncome.toFixed(2)}</p>
          </div>
          <div class="summary-item">
            <h3>Total Expenses</h3>
            <p class="expense">$${monthlyExpenses.toFixed(2)}</p>
          </div>
          <div class="summary-item">
            <h3>Balance</h3>
            <p style="color: ${monthlyBalance >= 0 ? "#10b981" : "#ef4444"}">$${monthlyBalance.toFixed(2)}</p>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Description</th>
              <th>Amount</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            ${allTransactions
              .map(
                (t) => `
              <tr>
                <td>${t.date}</td>
                <td>${t.type}</td>
                <td>${t.description}</td>
                <td class="${t.type}">${t.type === "income" ? "+" : "-"}$${t.amount.toFixed(2)}</td>
                <td>${t.notes || "-"}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </body>
      </html>
    `;

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <div className="flex flex-col">
      <Header
        title="Reports & Charts"
        description="View detailed financial reports and visualizations"
      />

      <div className="flex-1 p-4 lg:p-6">
        {/* Controls */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Period:</span>
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((month) => (
                  <SelectItem key={month.value} value={month.value}>
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={exportToCSV}>
              <FileSpreadsheet className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
            <Button variant="outline" onClick={exportToPDF}>
              <FileText className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Monthly Income
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">
                +{formatCurrency(monthlyIncome)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Monthly Expenses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">
                -{formatCurrency(monthlyExpenses)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Net Balance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className={`text-2xl font-bold ${
                  monthlyBalance >= 0 ? "text-primary" : "text-destructive"
                }`}
              >
                {formatCurrency(monthlyBalance)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="mb-6 grid gap-4 lg:grid-cols-2">
          <MonthlyChart />
          <ExpensePieChart />
        </div>

        {/* Transactions Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{getMonthName(selectedMonth)} Transactions</CardTitle>
            <Download className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allTransactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">
                        No transactions for this month
                      </TableCell>
                    </TableRow>
                  ) : (
                    allTransactions.map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell>{formatDate(transaction.date)}</TableCell>
                        <TableCell className="capitalize">{transaction.type}</TableCell>
                        <TableCell className="font-medium">{transaction.description}</TableCell>
                        <TableCell
                          className={
                            transaction.type === "income"
                              ? "text-primary font-semibold"
                              : "text-destructive font-semibold"
                          }
                        >
                          {transaction.type === "income" ? "+" : "-"}
                          {formatCurrency(transaction.amount)}
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate text-muted-foreground">
                          {transaction.notes || "-"}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
