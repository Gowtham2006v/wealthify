"use client";

import { useState, useEffect } from "react";
import { Target, Plus, Trash2, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";

const STORAGE_KEY = "wealthify_financial_goals";

function getGoals() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveGoals(goals) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
}

export function FinancialGoals({ totalBalance = 0 }) {
  const [goals, setGoals] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [newGoal, setNewGoal] = useState({ name: "", target: "", current: "" });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setGoals(getGoals());
  }, []);

  if (!mounted) return null;

  const handleAdd = () => {
    const target = parseFloat(newGoal.target);
    const current = parseFloat(newGoal.current) || 0;
    if (!newGoal.name.trim() || isNaN(target) || target <= 0) return;

    const goal = {
      id: Date.now().toString(),
      name: newGoal.name.trim(),
      target,
      current,
      createdAt: new Date().toISOString(),
    };

    const updated = [...goals, goal];
    setGoals(updated);
    saveGoals(updated);
    setNewGoal({ name: "", target: "", current: "" });
    setShowForm(false);
  };

  const handleDelete = (id) => {
    const updated = goals.filter((g) => g.id !== id);
    setGoals(updated);
    saveGoals(updated);
  };

  const handleUpdateCurrent = (id, value) => {
    const amount = parseFloat(value);
    if (isNaN(amount)) return;
    const updated = goals.map((g) =>
      g.id === id ? { ...g, current: amount } : g
    );
    setGoals(updated);
    saveGoals(updated);
  };

  return (
    <Card className="dark:bg-gray-800/50 dark:border-gray-700">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-lg">
            <Target className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <CardTitle className="text-base font-semibold">Financial Goals</CardTitle>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-1"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus className="h-3 w-3" />
          Add Goal
        </Button>
      </CardHeader>
      <CardContent>
        {/* Add Goal Form */}
        {showForm && (
          <div className="space-y-3 mb-4 p-3 rounded-lg border dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            <Input
              placeholder="Goal name (e.g., Vacation Fund)"
              value={newGoal.name}
              onChange={(e) => setNewGoal({ ...newGoal, name: e.target.value })}
              className="h-8 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                placeholder="Target amount (₹)"
                value={newGoal.target}
                onChange={(e) =>
                  setNewGoal({ ...newGoal, target: e.target.value })
                }
                className="h-8 text-sm"
              />
              <Input
                type="number"
                placeholder="Saved so far (₹)"
                value={newGoal.current}
                onChange={(e) =>
                  setNewGoal({ ...newGoal, current: e.target.value })
                }
                className="h-8 text-sm"
              />
            </div>
            <div className="flex gap-2">
              <Button size="sm" className="flex-1 h-7 text-xs" onClick={handleAdd}>
                Save Goal
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Goals List */}
        <div className="space-y-4">
          {goals.length === 0 && !showForm && (
            <div className="text-center py-4">
              <Target className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
              <p className="text-sm text-muted-foreground">No goals set yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                Set financial goals to track your savings progress
              </p>
            </div>
          )}

          {goals.map((goal) => {
            const percent = Math.min((goal.current / goal.target) * 100, 100);
            const isCompleted = percent >= 100;

            return (
              <div
                key={goal.id}
                className={`p-3 rounded-lg border dark:border-gray-700 ${
                  isCompleted
                    ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
                    : "bg-white dark:bg-gray-800"
                } transition-colors`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {isCompleted ? (
                      <span className="text-lg">🎉</span>
                    ) : (
                      <TrendingUp className="h-4 w-4 text-blue-500" />
                    )}
                    <span className="text-sm font-medium">{goal.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-muted-foreground hover:text-red-500"
                    onClick={() => handleDelete(goal.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                  <span>{formatCurrency(goal.current)} saved</span>
                  <span>{formatCurrency(goal.target)} target</span>
                </div>
                <Progress
                  value={percent}
                  extraStyles={
                    isCompleted
                      ? "bg-green-500"
                      : percent >= 50
                      ? "bg-blue-500"
                      : "bg-orange-500"
                  }
                />
                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-xs font-medium">
                    {percent.toFixed(0)}% complete
                  </span>
                  {!isCompleted && (
                    <Input
                      type="number"
                      className="w-24 h-6 text-xs"
                      placeholder="Update ₹"
                      onBlur={(e) => {
                        if (e.target.value) {
                          handleUpdateCurrent(goal.id, e.target.value);
                          e.target.value = "";
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && e.target.value) {
                          handleUpdateCurrent(goal.id, e.target.value);
                          e.target.value = "";
                        }
                      }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
