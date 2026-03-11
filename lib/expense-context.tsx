"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import {
  Income,
  Expense,
  Category,
  Budget,
  mockIncomes,
  mockExpenses,
  mockBudgets,
  defaultCategories,
  getCurrentMonth,
} from "./store";

interface ExpenseContextType {
  incomes: Income[];
  expenses: Expense[];
  categories: Category[];
  budgets: Budget[];
  addIncome: (income: Omit<Income, "id" | "userId">) => void;
  updateIncome: (id: string, income: Partial<Income>) => void;
  deleteIncome: (id: string) => void;
  addExpense: (expense: Omit<Expense, "id" | "userId">) => void;
  updateExpense: (id: string, expense: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  addCategory: (category: Omit<Category, "id">) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  setBudget: (categoryId: string, amount: number, month?: string) => void;
  getTotalIncome: (month?: string) => number;
  getTotalExpenses: (month?: string) => number;
  getBalance: (month?: string) => number;
  getExpensesByCategory: (month?: string) => { category: Category; total: number }[];
  getCategoryById: (id: string) => Category | undefined;
  getBudgetForCategory: (categoryId: string, month?: string) => Budget | undefined;
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [incomes, setIncomes] = useState<Income[]>(mockIncomes);
  const [expenses, setExpenses] = useState<Expense[]>(mockExpenses);
  const [categories, setCategories] = useState<Category[]>(defaultCategories);
  const [budgets, setBudgets] = useState<Budget[]>(mockBudgets);

  const addIncome = (income: Omit<Income, "id" | "userId">) => {
    const newIncome: Income = {
      ...income,
      id: `i${Date.now()}`,
      userId: "1",
    };
    setIncomes((prev) => [newIncome, ...prev]);
  };

  const updateIncome = (id: string, income: Partial<Income>) => {
    setIncomes((prev) =>
      prev.map((i) => (i.id === id ? { ...i, ...income } : i))
    );
  };

  const deleteIncome = (id: string) => {
    setIncomes((prev) => prev.filter((i) => i.id !== id));
  };

  const addExpense = (expense: Omit<Expense, "id" | "userId">) => {
    const newExpense: Expense = {
      ...expense,
      id: `e${Date.now()}`,
      userId: "1",
    };
    setExpenses((prev) => [newExpense, ...prev]);
  };

  const updateExpense = (id: string, expense: Partial<Expense>) => {
    setExpenses((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...expense } : e))
    );
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const addCategory = (category: Omit<Category, "id">) => {
    const newCategory: Category = {
      ...category,
      id: `c${Date.now()}`,
    };
    setCategories((prev) => [...prev, newCategory]);
  };

  const updateCategory = (id: string, category: Partial<Category>) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...category } : c))
    );
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    // Also delete related expenses and budgets
    setExpenses((prev) => prev.filter((e) => e.categoryId !== id));
    setBudgets((prev) => prev.filter((b) => b.categoryId !== id));
  };

  const setBudgetFn = (categoryId: string, amount: number, month?: string) => {
    const targetMonth = month || getCurrentMonth();
    const existingBudget = budgets.find(
      (b) => b.categoryId === categoryId && b.month === targetMonth
    );

    if (existingBudget) {
      setBudgets((prev) =>
        prev.map((b) =>
          b.id === existingBudget.id ? { ...b, amount } : b
        )
      );
    } else {
      const newBudget: Budget = {
        id: `b${Date.now()}`,
        categoryId,
        amount,
        month: targetMonth,
        userId: "1",
      };
      setBudgets((prev) => [...prev, newBudget]);
    }
  };

  const getTotalIncome = (month?: string) => {
    let filteredIncomes = incomes;
    if (month) {
      filteredIncomes = incomes.filter((i) => i.date.startsWith(month));
    }
    return filteredIncomes.reduce((sum, i) => sum + i.amount, 0);
  };

  const getTotalExpenses = (month?: string) => {
    let filteredExpenses = expenses;
    if (month) {
      filteredExpenses = expenses.filter((e) => e.date.startsWith(month));
    }
    return filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  };

  const getBalance = (month?: string) => {
    return getTotalIncome(month) - getTotalExpenses(month);
  };

  const getExpensesByCategory = (month?: string) => {
    let filteredExpenses = expenses;
    if (month) {
      filteredExpenses = expenses.filter((e) => e.date.startsWith(month));
    }

    const categoryTotals = new Map<string, number>();
    filteredExpenses.forEach((e) => {
      const current = categoryTotals.get(e.categoryId) || 0;
      categoryTotals.set(e.categoryId, current + e.amount);
    });

    return Array.from(categoryTotals.entries())
      .map(([categoryId, total]) => ({
        category: categories.find((c) => c.id === categoryId) || categories[7],
        total,
      }))
      .sort((a, b) => b.total - a.total);
  };

  const getCategoryById = (id: string) => {
    return categories.find((c) => c.id === id);
  };

  const getBudgetForCategory = (categoryId: string, month?: string) => {
    const targetMonth = month || getCurrentMonth();
    return budgets.find(
      (b) => b.categoryId === categoryId && b.month === targetMonth
    );
  };

  return (
    <ExpenseContext.Provider
      value={{
        incomes,
        expenses,
        categories,
        budgets,
        addIncome,
        updateIncome,
        deleteIncome,
        addExpense,
        updateExpense,
        deleteExpense,
        addCategory,
        updateCategory,
        deleteCategory,
        setBudget: setBudgetFn,
        getTotalIncome,
        getTotalExpenses,
        getBalance,
        getExpensesByCategory,
        getCategoryById,
        getBudgetForCategory,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (context === undefined) {
    throw new Error("useExpenses must be used within an ExpenseProvider");
  }
  return context;
}
