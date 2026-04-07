"use client";

import { useState, useEffect } from "react";
import { Brain, Loader2, RefreshCw, TrendingUp, TrendingDown, AlertTriangle, Lightbulb, Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import useFetch from "@/hooks/use-fetch";
import { getFinancialInsights } from "@/actions/insights";

const RISK_CONFIG = {
  low: { color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400", icon: Shield, label: "Low Risk" },
  medium: { color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400", icon: AlertTriangle, label: "Medium Risk" },
  high: { color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400", icon: AlertTriangle, label: "High Risk" },
};

export function AIInsights() {
  const {
    loading,
    fn: fetchInsights,
    data: insightsData,
  } = useFetch(getFinancialInsights);

  useEffect(() => {
    fetchInsights();
  }, []);

  const insights = insightsData?.data;
  const risk = RISK_CONFIG[insights?.riskLevel] || RISK_CONFIG.low;
  const RiskIcon = risk.icon;

  return (
    <Card className="dark:bg-gray-800/50 dark:border-gray-700 overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-lg">
            <Brain className="h-5 w-5 text-purple-600 dark:text-purple-400" />
          </div>
          <CardTitle className="text-base font-semibold">AI Financial Insights</CardTitle>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => fetchInsights()}
          disabled={loading}
          className="gap-1"
        >
          <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </CardHeader>
      <CardContent className="pt-4">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-purple-500" />
            <span className="ml-2 text-sm text-muted-foreground">Analyzing your finances...</span>
          </div>
        ) : insights ? (
          <div className="space-y-4">
            {/* Summary & Risk */}
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm text-muted-foreground flex-1">{insights.summary}</p>
              <Badge className={`${risk.color} gap-1 shrink-0`}>
                <RiskIcon className="h-3 w-3" />
                {risk.label}
              </Badge>
            </div>

            {/* Insights List */}
            <div className="space-y-2">
              {insights.insights?.map((insight, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <div className="p-1 rounded bg-blue-100 dark:bg-blue-900/50 shrink-0 mt-0.5">
                    {i % 2 === 0 ? (
                      <TrendingUp className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-orange-600 dark:text-orange-400" />
                    )}
                  </div>
                  <p className="text-sm">{insight}</p>
                </div>
              ))}
            </div>

            {/* Savings Tip */}
            {insights.savingsTip && (
              <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                <Lightbulb className="h-4 w-4 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-green-700 dark:text-green-400 mb-0.5">💡 Savings Tip</p>
                  <p className="text-sm text-green-800 dark:text-green-300">{insights.savingsTip}</p>
                </div>
              </div>
            )}
          </div>
        ) : insightsData?.success === false || (!insights && !loading) ? (
          <div className="text-center py-6 space-y-3">
            <AlertTriangle className="h-8 w-8 text-yellow-500 mx-auto" />
            <p className="text-sm text-muted-foreground">
              Could not generate insights. Click refresh to try again.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchInsights()}
              className="gap-1"
            >
              <RefreshCw className="h-3 w-3" />
              Try Again
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-purple-500" />
            <span className="ml-2 text-sm text-muted-foreground">Loading insights...</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
