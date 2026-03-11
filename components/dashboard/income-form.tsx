"use client";

import { useState } from "react";
import { useExpenses } from "@/lib/expense-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field";
import { Plus } from "lucide-react";
import { Income } from "@/lib/store";

interface IncomeFormProps {
  income?: Income;
  onClose?: () => void;
  trigger?: React.ReactNode;
}

export function IncomeForm({ income, onClose, trigger }: IncomeFormProps) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(income?.amount?.toString() || "");
  const [source, setSource] = useState(income?.source || "");
  const [date, setDate] = useState(income?.date || new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState(income?.notes || "");
  const { addIncome, updateIncome } = useExpenses();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const incomeData = {
      amount: parseFloat(amount),
      source,
      date,
      notes,
    };

    if (income) {
      updateIncome(income.id, incomeData);
    } else {
      addIncome(incomeData);
    }

    setOpen(false);
    setAmount("");
    setSource("");
    setDate(new Date().toISOString().split("T")[0]);
    setNotes("");
    onClose?.();
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      onClose?.();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Income
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{income ? "Edit Income" : "Add New Income"}</DialogTitle>
          <DialogDescription>
            {income
              ? "Update the income details below."
              : "Enter the details of your income below."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup className="py-4">
            <Field>
              <FieldLabel htmlFor="amount">Amount</FieldLabel>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="source">Source</FieldLabel>
              <Input
                id="source"
                placeholder="e.g., Salary, Freelance, Investment"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="date">Date</FieldLabel>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="notes">Notes (Optional)</FieldLabel>
              <Textarea
                id="notes"
                placeholder="Add any additional notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{income ? "Update" : "Add"} Income</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
