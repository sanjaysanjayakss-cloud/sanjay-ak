"use client";

import { useState } from "react";
import { useExpenses } from "@/lib/expense-context";
import { formatCurrency, getCurrentMonth, getMonthName } from "@/lib/store";
import { Header } from "@/components/dashboard/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field";
import { Target, AlertTriangle, CheckCircle } from "lucide-react";

export default function BudgetsPage() {
  const { categories, expenses, budgets, setBudget, getBudgetForCategory } = useExpenses();
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [budgetAmount, setBudgetAmount] = useState("");

  const currentMonth = getCurrentMonth();

  // Calculate spending per category for current month
  const getCategorySpending = (categoryId: string) => {
    return expenses
      .filter((e) => e.categoryId === categoryId && e.date.startsWith(currentMonth))
      .reduce((sum, e) => sum + e.amount, 0);
  };

  const handleSaveBudget = () => {
    if (editingCategory && budgetAmount) {
      setBudget(editingCategory, parseFloat(budgetAmount));
      setEditingCategory(null);
      setBudgetAmount("");
    }
  };

  const openBudgetDialog = (categoryId: string) => {
    const existingBudget = getBudgetForCategory(categoryId);
    setBudgetAmount(existingBudget?.amount?.toString() || "");
    setEditingCategory(categoryId);
  };

  // Calculate totals
  const totalBudget = categories.reduce((sum, cat) => {
    const budget = getBudgetForCategory(cat.id);
    return sum + (budget?.amount || 0);
  }, 0);

  const totalSpent = categories.reduce((sum, cat) => {
    return sum + getCategorySpending(cat.id);
  }, 0);

  const budgetUtilization = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  return (
    <div className="flex flex-col">
      <Header
        title="Budget Settings"
        description={`Set and manage budgets for ${getMonthName(currentMonth)}`}
      />

      <div className="flex-1 p-4 lg:p-6">
        {/* Summary Cards */}
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Budget
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalBudget)}</div>
              <p className="text-xs text-muted-foreground">This month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Spent
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalSpent)}</div>
              <p className="text-xs text-muted-foreground">
                {budgetUtilization.toFixed(1)}% of budget
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Remaining
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className={`text-2xl font-bold ${
                  totalBudget - totalSpent >= 0 ? "text-primary" : "text-destructive"
                }`}
              >
                {formatCurrency(totalBudget - totalSpent)}
              </div>
              <p className="text-xs text-muted-foreground">Available to spend</p>
            </CardContent>
          </Card>
        </div>

        {/* Category Budgets */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Category Budgets</CardTitle>
              <Target className="h-5 w-5 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {categories.map((category) => {
                const budget = getBudgetForCategory(category.id);
                const spent = getCategorySpending(category.id);
                const budgetAmount = budget?.amount || 0;
                const percentage = budgetAmount > 0 ? (spent / budgetAmount) * 100 : 0;
                const isOverBudget = percentage > 100;
                const isNearBudget = percentage >= 80 && percentage <= 100;

                return (
                  <div key={category.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: category.color }}
                        />
                        <span className="font-medium">{category.name}</span>
                        {isOverBudget && (
                          <AlertTriangle className="h-4 w-4 text-destructive" />
                        )}
                        {!isOverBudget && percentage > 0 && percentage < 80 && (
                          <CheckCircle className="h-4 w-4 text-primary" />
                        )}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openBudgetDialog(category.id)}
                      >
                        {budgetAmount > 0 ? "Edit Budget" : "Set Budget"}
                      </Button>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {formatCurrency(spent)} / {formatCurrency(budgetAmount)}
                      </span>
                      <span
                        className={
                          isOverBudget
                            ? "text-destructive"
                            : isNearBudget
                            ? "text-warning"
                            : "text-muted-foreground"
                        }
                      >
                        {percentage.toFixed(0)}%
                      </span>
                    </div>
                    <Progress
                      value={Math.min(percentage, 100)}
                      className={`h-2 ${
                        isOverBudget
                          ? "[&>div]:bg-destructive"
                          : isNearBudget
                          ? "[&>div]:bg-warning"
                          : ""
                      }`}
                    />
                    {isOverBudget && (
                      <p className="text-xs text-destructive">
                        Over budget by {formatCurrency(spent - budgetAmount)}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Budget Dialog */}
      <Dialog open={!!editingCategory} onOpenChange={() => setEditingCategory(null)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Set Monthly Budget</DialogTitle>
            <DialogDescription>
              Set the monthly budget for{" "}
              {categories.find((c) => c.id === editingCategory)?.name}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="py-4">
            <Field>
              <FieldLabel htmlFor="budget">Budget Amount</FieldLabel>
              <Input
                id="budget"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(e.target.value)}
              />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingCategory(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveBudget}>Save Budget</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
