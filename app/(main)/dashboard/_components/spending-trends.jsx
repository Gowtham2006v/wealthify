"use client";

import { useState, useMemo, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";

// Simple linear regression for trend prediction
function linearRegression(data) {
  const n = data.length;
  if (n < 2) return { slope: 0, intercept: data[0]?.y || 0 };

  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
  data.forEach((d, i) => {
    sumX += i;
    sumY += d.y;
    sumXY += i * d.y;
    sumXX += i * i;
  });

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

export function SpendingTrends({ transactions = [] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const chartData = useMemo(() => {
    // Get last 6 months of data
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const date = subMonths(new Date(), i);
      const start = startOfMonth(date);
      const end = endOfMonth(date);
      const monthLabel = format(date, "MMM yy");

      const monthExpenses = transactions
        .filter((t) => {
          const d = new Date(t.date);
          return t.type === "EXPENSE" && d >= start && d <= end;
        })
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const monthIncome = transactions
        .filter((t) => {
          const d = new Date(t.date);
          return t.type === "INCOME" && d >= start && d <= end;
        })
        .reduce((sum, t) => sum + Number(t.amount), 0);

      months.push({
        name: monthLabel,
        expense: Math.round(monthExpenses),
        income: Math.round(monthIncome),
        net: Math.round(monthIncome - monthExpenses),
      });
    }

    // Predict next 2 months using linear regression
    const expenseData = months.map((m, i) => ({ x: i, y: m.expense }));
    const incomeData = months.map((m, i) => ({ x: i, y: m.income }));

    const expReg = linearRegression(expenseData);
    const incReg = linearRegression(incomeData);

    for (let i = 1; i <= 2; i++) {
      const futureDate = subMonths(new Date(), -(i));
      const futureLabel = format(futureDate, "MMM yy");
      const idx = months.length - 1 + i;

      const predictedExpense = Math.max(0, Math.round(expReg.slope * idx + expReg.intercept));
      const predictedIncome = Math.max(0, Math.round(incReg.slope * idx + incReg.intercept));

      months.push({
        name: futureLabel,
        expense: null,
        income: null,
        net: null,
        predictedExpense,
        predictedIncome,
        predictedNet: predictedIncome - predictedExpense,
        isPrediction: true,
      });
    }

    return months;
  }, [transactions]);

  const trend = useMemo(() => {
    const actuals = chartData.filter((d) => !d.isPrediction);
    if (actuals.length < 2) return null;
    const last = actuals[actuals.length - 1];
    const prev = actuals[actuals.length - 2];
    const change = last.expense - prev.expense;
    const percentChange = prev.expense > 0 ? (change / prev.expense) * 100 : 0;
    return { change, percentChange, increasing: change > 0 };
  }, [chartData]);

  if (!mounted) {
    return <div className="h-[400px] w-full bg-slate-50 dark:bg-gray-800 animate-pulse rounded-xl" />;
  }

  return (
    <Card className="dark:bg-gray-800/50 dark:border-gray-700">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
            <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <CardTitle className="text-base font-semibold">Spending Trends & Predictions</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Past 6 months + 2 month forecast (dashed lines)
            </p>
          </div>
        </div>
        {trend && (
          <Badge
            className={
              trend.increasing
                ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
            }
          >
            {trend.increasing ? (
              <TrendingUp className="h-3 w-3 mr-1" />
            ) : (
              <TrendingDown className="h-3 w-3 mr-1" />
            )}
            {Math.abs(trend.percentChange).toFixed(1)}% vs last month
          </Badge>
        )}
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
              <XAxis dataKey="name" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} />
              <Tooltip
                formatter={(value, name) => [formatCurrency(value), name]}
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "var(--radius)",
                  fontSize: "12px",
                }}
              />
              <Legend />
              {/* Actual data lines */}
              <Line
                type="monotone"
                dataKey="expense"
                name="Expenses"
                stroke="#ef4444"
                strokeWidth={2}
                dot={{ r: 3 }}
                connectNulls={false}
              />
              <Line
                type="monotone"
                dataKey="income"
                name="Income"
                stroke="#22c55e"
                strokeWidth={2}
                dot={{ r: 3 }}
                connectNulls={false}
              />
              {/* Prediction lines */}
              <Line
                type="monotone"
                dataKey="predictedExpense"
                name="Predicted Expenses"
                stroke="#ef4444"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ r: 3, strokeDasharray: "" }}
                connectNulls={false}
              />
              <Line
                type="monotone"
                dataKey="predictedIncome"
                name="Predicted Income"
                stroke="#22c55e"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ r: 3, strokeDasharray: "" }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
