"use client";

import { useState } from "react";
import { useExpenses } from "@/lib/expense-context";
import { formatCurrency, formatDate, getCurrentMonth, getMonthName } from "@/lib/store";
import { Header } from "@/components/dashboard/header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ExpenseForm } from "@/components/dashboard/expense-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { TrendingDown, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Expense } from "@/lib/store";

export default function ExpensesPage() {
  const { expenses, deleteExpense, getTotalExpenses, getCategoryById } = useExpenses();
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);

  const currentMonth = getCurrentMonth();
  const monthlyExpenses = getTotalExpenses(currentMonth);
  const totalExpenses = getTotalExpenses();

  const sortedExpenses = [...expenses].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const handleDelete = () => {
    if (deletingExpense) {
      deleteExpense(deletingExpense.id);
      setDeletingExpense(null);
    }
  };

  return (
    <div className="flex flex-col">
      <Header
        title="Expense Management"
        description="Track and manage your expenses"
      />

      <div className="flex-1 p-4 lg:p-6">
        {/* Stats */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <StatCard
            title="Total Expenses"
            value={formatCurrency(totalExpenses)}
            description="All time expenses"
            icon={TrendingDown}
            iconClassName="bg-destructive/10 text-destructive"
          />
          <StatCard
            title={`${getMonthName(currentMonth)} Expenses`}
            value={formatCurrency(monthlyExpenses)}
            description="This month"
            icon={TrendingDown}
            iconClassName="bg-destructive/10 text-destructive"
          />
        </div>

        {/* Expense Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Expense History</CardTitle>
            <ExpenseForm />
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead className="w-[70px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedExpenses.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">
                        No expense entries yet. Add your first expense!
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedExpenses.map((expense) => {
                      const category = getCategoryById(expense.categoryId);
                      return (
                        <TableRow key={expense.id}>
                          <TableCell>
                            <Badge
                              variant="secondary"
                              style={{ backgroundColor: `${category?.color}20`, color: category?.color }}
                            >
                              {category?.name || "Unknown"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-destructive font-semibold">
                            -{formatCurrency(expense.amount)}
                          </TableCell>
                          <TableCell>{formatDate(expense.date)}</TableCell>
                          <TableCell className="max-w-[200px] truncate text-muted-foreground">
                            {expense.notes || "-"}
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setEditingExpense(expense)}>
                                  <Pencil className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => setDeletingExpense(expense)}
                                  className="text-destructive"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Edit Dialog */}
      {editingExpense && (
        <ExpenseForm
          expense={editingExpense}
          onClose={() => setEditingExpense(null)}
          trigger={<span className="hidden" />}
        />
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingExpense} onOpenChange={() => setDeletingExpense(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Expense</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this expense entry? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
