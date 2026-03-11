// Mock data store for the expense tracker
// In production, this would be replaced with a real database

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Income {
  id: string;
  amount: number;
  source: string;
  date: string;
  notes: string;
  userId: string;
}

export interface Expense {
  id: string;
  amount: number;
  categoryId: string;
  date: string;
  notes: string;
  userId: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  month: string;
  userId: string;
}

// Default categories
export const defaultCategories: Category[] = [
  { id: "1", name: "Food & Dining", icon: "utensils", color: "#10b981" },
  { id: "2", name: "Transportation", icon: "car", color: "#3b82f6" },
  { id: "3", name: "Shopping", icon: "shopping-bag", color: "#f59e0b" },
  { id: "4", name: "Bills & Utilities", icon: "file-text", color: "#ef4444" },
  { id: "5", name: "Entertainment", icon: "film", color: "#8b5cf6" },
  { id: "6", name: "Healthcare", icon: "heart", color: "#ec4899" },
  { id: "7", name: "Travel", icon: "plane", color: "#06b6d4" },
  { id: "8", name: "Other", icon: "more-horizontal", color: "#6b7280" },
];

// Sample mock data
export const mockIncomes: Income[] = [
  { id: "i1", amount: 5000, source: "Salary", date: "2026-03-01", notes: "Monthly salary", userId: "1" },
  { id: "i2", amount: 500, source: "Freelance", date: "2026-03-05", notes: "Website project", userId: "1" },
  { id: "i3", amount: 200, source: "Dividends", date: "2026-03-10", notes: "Stock dividends", userId: "1" },
  { id: "i4", amount: 5000, source: "Salary", date: "2026-02-01", notes: "Monthly salary", userId: "1" },
  { id: "i5", amount: 800, source: "Freelance", date: "2026-02-15", notes: "Mobile app project", userId: "1" },
  { id: "i6", amount: 5000, source: "Salary", date: "2026-01-01", notes: "Monthly salary", userId: "1" },
];

export const mockExpenses: Expense[] = [
  { id: "e1", amount: 150, categoryId: "1", date: "2026-03-02", notes: "Groceries", userId: "1" },
  { id: "e2", amount: 50, categoryId: "2", date: "2026-03-03", notes: "Gas", userId: "1" },
  { id: "e3", amount: 200, categoryId: "3", date: "2026-03-04", notes: "New clothes", userId: "1" },
  { id: "e4", amount: 120, categoryId: "4", date: "2026-03-05", notes: "Electric bill", userId: "1" },
  { id: "e5", amount: 80, categoryId: "5", date: "2026-03-06", notes: "Movie tickets", userId: "1" },
  { id: "e6", amount: 300, categoryId: "1", date: "2026-03-07", notes: "Restaurant dinner", userId: "1" },
  { id: "e7", amount: 45, categoryId: "2", date: "2026-03-08", notes: "Uber rides", userId: "1" },
  { id: "e8", amount: 500, categoryId: "7", date: "2026-03-09", notes: "Flight tickets", userId: "1" },
  { id: "e9", amount: 180, categoryId: "1", date: "2026-02-10", notes: "Groceries", userId: "1" },
  { id: "e10", amount: 250, categoryId: "3", date: "2026-02-15", notes: "Electronics", userId: "1" },
  { id: "e11", amount: 100, categoryId: "4", date: "2026-02-20", notes: "Internet bill", userId: "1" },
  { id: "e12", amount: 200, categoryId: "1", date: "2026-01-05", notes: "Groceries", userId: "1" },
  { id: "e13", amount: 350, categoryId: "3", date: "2026-01-10", notes: "Shoes", userId: "1" },
];

export const mockBudgets: Budget[] = [
  { id: "b1", categoryId: "1", amount: 600, month: "2026-03", userId: "1" },
  { id: "b2", categoryId: "2", amount: 200, month: "2026-03", userId: "1" },
  { id: "b3", categoryId: "3", amount: 400, month: "2026-03", userId: "1" },
  { id: "b4", categoryId: "4", amount: 300, month: "2026-03", userId: "1" },
  { id: "b5", categoryId: "5", amount: 150, month: "2026-03", userId: "1" },
  { id: "b6", categoryId: "6", amount: 100, month: "2026-03", userId: "1" },
  { id: "b7", categoryId: "7", amount: 500, month: "2026-03", userId: "1" },
];

export const mockUsers: User[] = [
  { id: "1", name: "John Doe", email: "john@example.com", password: "password123" },
];

// Helper functions
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function getMonthName(monthString: string): string {
  const [year, month] = monthString.split("-");
  return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  });
}
