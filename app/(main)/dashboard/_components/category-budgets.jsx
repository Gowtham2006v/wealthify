"use client";

import { useState, useEffect } from "react";
import { Pencil, Check, X, BarChart3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";
import { defaultCategories, categoryColors } from "@/data/categories";

const STORAGE_KEY = "wealthify_category_budgets";

function getCategoryBudgets() {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveCategoryBudgets(budgets) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(budgets));
}

export function CategoryBudgets({ transactions = [] }) {
  const [budgets, setBudgets] = useState({});
  const [editingCategory, setEditingCategory] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setBudgets(getCategoryBudgets());
  }, []);

  if (!mounted) return null;

  // Calculate current month expenses by category
  const now = new Date();
  const currentMonthExpenses = transactions
    .filter((t) => {
      const d = new Date(t.date);
      return (
        t.type === "EXPENSE" &&
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      );
    })
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + Number(t.amount);
      return acc;
    }, {});

  const expenseCategories = defaultCategories.filter((c) => c.type === "EXPENSE");

  const handleSave = (categoryId) => {
    const amount = parseFloat(editValue);
    if (isNaN(amount) || amount <= 0) return;
    const updated = { ...budgets, [categoryId]: amount };
    setBudgets(updated);
    saveCategoryBudgets(updated);
    setEditingCategory(null);
    setEditValue("");
  };

  const handleRemove = (categoryId) => {
    const updated = { ...budgets };
    delete updated[categoryId];
    setBudgets(updated);
    saveCategoryBudgets(updated);
  };

  // Only show categories that have budgets set OR have expenses this month
  const relevantCategories = expenseCategories.filter(
    (c) => budgets[c.id] || currentMonthExpenses[c.id]
  );

  return (
    <Card className="dark:bg-gray-800/50 dark:border-gray-700">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-orange-100 dark:bg-orange-900/50 rounded-lg">
            <BarChart3 className="h-5 w-5 text-orange-600 dark:text-orange-400" />
          </div>
          <CardTitle className="text-base font-semibold">Category Budgets</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {relevantCategories.length === 0 && !editingCategory && (
            <p className="text-sm text-muted-foreground text-center py-2">
              No category budgets set. Click a category below to set one.
            </p>
          )}

          {relevantCategories.map((category) => {
            const spent = currentMonthExpenses[category.id] || 0;
            const budget = budgets[category.id];
            const percent = budget ? Math.min((spent / budget) * 100, 100) : 0;
            const isEditing = editingCategory === category.id;

            return (
              <div key={category.id} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: categoryColors[category.id] }}
                    />
                    <span className="text-sm font-medium">{category.name}</span>
                  </div>
                  {isEditing ? (
                    <div className="flex items-center gap-1">
                      <Input
                        type="number"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="w-24 h-7 text-xs"
                        placeholder="Amount"
                        autoFocus
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => handleSave(category.id)}
                      >
                        <Check className="h-3 w-3 text-green-500" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => setEditingCategory(null)}
                      >
                        <X className="h-3 w-3 text-red-500" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {formatCurrency(spent)}
                        {budget ? ` / ${formatCurrency(budget)}` : ""}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5"
                        onClick={() => {
                          setEditingCategory(category.id);
                          setEditValue(budget?.toString() || "");
                        }}
                      >
                        <Pencil className="h-2.5 w-2.5" />
                      </Button>
                    </div>
                  )}
                </div>
                {budget && (
                  <Progress
                    value={percent}
                    extraStyles={`${
                      percent >= 90
                        ? "bg-red-500"
                        : percent >= 75
                        ? "bg-yellow-500"
                        : "bg-green-500"
                    }`}
                  />
                )}
              </div>
            );
          })}

          {/* Add budget for new category */}
          {!editingCategory && (
            <div className="pt-2 border-t dark:border-gray-700">
              <p className="text-xs text-muted-foreground mb-2">Set budget for category:</p>
              <div className="flex flex-wrap gap-1.5">
                {expenseCategories
                  .filter((c) => !budgets[c.id])
                  .slice(0, 6)
                  .map((c) => (
                    <Button
                      key={c.id}
                      variant="outline"
                      size="sm"
                      className="h-6 text-xs px-2"
                      onClick={() => {
                        setEditingCategory(c.id);
                        setEditValue("");
                      }}
                    >
                      {c.name}
                    </Button>
                  ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
