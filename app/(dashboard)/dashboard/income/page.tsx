"use client";

import { useState } from "react";
import { useExpenses } from "@/lib/expense-context";
import { formatCurrency, formatDate, getCurrentMonth, getMonthName } from "@/lib/store";
import { Header } from "@/components/dashboard/header";
import { StatCard } from "@/components/dashboard/stat-card";
import { IncomeForm } from "@/components/dashboard/income-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { TrendingUp, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Income } from "@/lib/store";

export default function IncomePage() {
  const { incomes, deleteIncome, getTotalIncome } = useExpenses();
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);
  const [deletingIncome, setDeletingIncome] = useState<Income | null>(null);

  const currentMonth = getCurrentMonth();
  const monthlyIncome = getTotalIncome(currentMonth);
  const totalIncome = getTotalIncome();

  const sortedIncomes = [...incomes].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const handleDelete = () => {
    if (deletingIncome) {
      deleteIncome(deletingIncome.id);
      setDeletingIncome(null);
    }
  };

  return (
    <div className="flex flex-col">
      <Header
        title="Income Management"
        description="Track and manage your income sources"
      />

      <div className="flex-1 p-4 lg:p-6">
        {/* Stats */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <StatCard
            title="Total Income"
            value={formatCurrency(totalIncome)}
            description="All time income"
            icon={TrendingUp}
            iconClassName="bg-primary/10 text-primary"
          />
          <StatCard
            title={`${getMonthName(currentMonth)} Income`}
            value={formatCurrency(monthlyIncome)}
            description="This month"
            icon={TrendingUp}
            iconClassName="bg-primary/10 text-primary"
          />
        </div>

        {/* Income Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Income History</CardTitle>
            <IncomeForm />
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Source</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead className="w-[70px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedIncomes.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">
                        No income entries yet. Add your first income!
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedIncomes.map((income) => (
                      <TableRow key={income.id}>
                        <TableCell className="font-medium">{income.source}</TableCell>
                        <TableCell className="text-primary font-semibold">
                          +{formatCurrency(income.amount)}
                        </TableCell>
                        <TableCell>{formatDate(income.date)}</TableCell>
                        <TableCell className="max-w-[200px] truncate text-muted-foreground">
                          {income.notes || "-"}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setEditingIncome(income)}>
                                <Pencil className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => setDeletingIncome(income)}
                                className="text-destructive"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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

      {/* Edit Dialog */}
      {editingIncome && (
        <IncomeForm
          income={editingIncome}
          onClose={() => setEditingIncome(null)}
          trigger={<span className="hidden" />}
        />
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingIncome} onOpenChange={() => setDeletingIncome(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Income</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this income entry? This action cannot be undone.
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
