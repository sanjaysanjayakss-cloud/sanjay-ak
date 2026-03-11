"use client";

import { useState } from "react";
import { useExpenses } from "@/lib/expense-context";
import { formatCurrency, getCurrentMonth } from "@/lib/store";
import { Header } from "@/components/dashboard/header";
import { CategoryForm } from "@/components/dashboard/category-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Pencil, Trash2, Tags } from "lucide-react";
import { Category } from "@/lib/store";

export default function CategoriesPage() {
  const { categories, expenses, deleteCategory } = useExpenses();
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  const currentMonth = getCurrentMonth();

  // Calculate spending per category
  const getCategorySpending = (categoryId: string) => {
    return expenses
      .filter((e) => e.categoryId === categoryId && e.date.startsWith(currentMonth))
      .reduce((sum, e) => sum + e.amount, 0);
  };

  const getTotalCategorySpending = (categoryId: string) => {
    return expenses
      .filter((e) => e.categoryId === categoryId)
      .reduce((sum, e) => sum + e.amount, 0);
  };

  const handleDelete = () => {
    if (deletingCategory) {
      deleteCategory(deletingCategory.id);
      setDeletingCategory(null);
    }
  };

  return (
    <div className="flex flex-col">
      <Header
        title="Category Management"
        description="Organize your expenses with custom categories"
      />

      <div className="flex-1 p-4 lg:p-6">
        {/* Header Actions */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tags className="h-5 w-5 text-muted-foreground" />
            <span className="text-muted-foreground">
              {categories.length} {categories.length === 1 ? "category" : "categories"}
            </span>
          </div>
          <CategoryForm />
        </div>

        {/* Categories Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((category) => {
            const monthlySpending = getCategorySpending(category.id);
            const totalSpending = getTotalCategorySpending(category.id);
            
            return (
              <Card key={category.id} className="relative overflow-hidden">
                <div
                  className="absolute left-0 top-0 h-full w-1"
                  style={{ backgroundColor: category.color }}
                />
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="flex h-8 w-8 items-center justify-center rounded-lg"
                        style={{ backgroundColor: `${category.color}20` }}
                      >
                        <span style={{ color: category.color }} className="text-sm font-semibold">
                          {category.name.charAt(0)}
                        </span>
                      </div>
                      <CardTitle className="text-base">{category.name}</CardTitle>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => setEditingCategory(category)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => setDeletingCategory(category)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">This month</span>
                      <span className="font-medium">{formatCurrency(monthlySpending)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">All time</span>
                      <span className="font-medium text-muted-foreground">
                        {formatCurrency(totalSpending)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {categories.length === 0 && (
          <Card className="mt-4">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Tags className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground text-center">
                No categories yet. Create your first category to start organizing expenses.
              </p>
              <CategoryForm trigger={<Button className="mt-4">Create Category</Button>} />
            </CardContent>
          </Card>
        )}
      </div>

      {/* Edit Dialog */}
      {editingCategory && (
        <CategoryForm
          category={editingCategory}
          onClose={() => setEditingCategory(null)}
          trigger={<span className="hidden" />}
        />
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingCategory} onOpenChange={() => setDeletingCategory(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Category</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{deletingCategory?.name}&quot;? This will also
              delete all expenses associated with this category. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
