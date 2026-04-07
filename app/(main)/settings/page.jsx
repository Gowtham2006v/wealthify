"use client";

import { useState, useEffect } from "react";
import { Bell, Mail, TrendingUp, AlertTriangle, Calendar, Save } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const STORAGE_KEY = "wealthify_notification_prefs";

const defaultPrefs = {
  budgetAlerts: true,
  monthlyReports: true,
  transactionReminders: false,
  goalAlerts: true,
  weeklyDigest: false,
  budgetThreshold: 80,
};

function getPrefs() {
  if (typeof window === "undefined") return defaultPrefs;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...defaultPrefs, ...JSON.parse(saved) } : defaultPrefs;
  } catch {
    return defaultPrefs;
  }
}

export default function SettingsPage() {
  const [prefs, setPrefs] = useState(defaultPrefs);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setPrefs(getPrefs());
  }, []);

  if (!mounted) return null;

  const handleToggle = (key) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    toast.success("Notification preferences saved!");
  };

  const notifications = [
    {
      key: "budgetAlerts",
      icon: AlertTriangle,
      title: "Budget Alerts",
      description: "Get notified when spending exceeds your budget threshold",
      color: "text-red-500",
      bgColor: "bg-red-100 dark:bg-red-900/50",
    },
    {
      key: "monthlyReports",
      icon: Calendar,
      title: "Monthly Reports",
      description: "Receive monthly financial summary reports via email",
      color: "text-blue-500",
      bgColor: "bg-blue-100 dark:bg-blue-900/50",
    },
    {
      key: "transactionReminders",
      icon: Bell,
      title: "Transaction Reminders",
      description: "Daily reminders to log your transactions",
      color: "text-purple-500",
      bgColor: "bg-purple-100 dark:bg-purple-900/50",
    },
    {
      key: "goalAlerts",
      icon: TrendingUp,
      title: "Goal Progress Alerts",
      description: "Get notified when you reach milestones on your financial goals",
      color: "text-green-500",
      bgColor: "bg-green-100 dark:bg-green-900/50",
    },
    {
      key: "weeklyDigest",
      icon: Mail,
      title: "Weekly Digest",
      description: "Receive a weekly summary of your spending activity",
      color: "text-orange-500",
      bgColor: "bg-orange-100 dark:bg-orange-900/50",
    },
  ];

  return (
    <div className="max-w-2xl mx-auto px-5">
      <div className="mb-8">
        <h1 className="text-5xl gradient-title">Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your notification preferences</p>
      </div>

      <Card className="dark:bg-gray-800/50 dark:border-gray-700">
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
              <Bell className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <CardTitle className="text-lg">Notification Preferences</CardTitle>
              <CardDescription>Choose what notifications you&apos;d like to receive</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-1">
          {notifications.map(({ key, icon: Icon, title, description, color, bgColor }) => (
            <div
              key={key}
              className="flex items-center justify-between py-4 px-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${bgColor} shrink-0`}>
                  <Icon className={`h-4 w-4 ${color}`} />
                </div>
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
                </div>
              </div>
              <Switch
                checked={prefs[key]}
                onCheckedChange={() => handleToggle(key)}
              />
            </div>
          ))}

          {/* Budget Alert Threshold */}
          {prefs.budgetAlerts && (
            <div className="pt-4 border-t dark:border-gray-700">
              <div className="flex items-center justify-between px-3">
                <div>
                  <p className="text-sm font-medium">Budget Alert Threshold</p>
                  <p className="text-xs text-muted-foreground">
                    Get alerted when spending reaches this % of budget
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="50"
                    max="100"
                    value={prefs.budgetThreshold}
                    onChange={(e) =>
                      setPrefs((prev) => ({
                        ...prev,
                        budgetThreshold: parseInt(e.target.value) || 80,
                      }))
                    }
                    className="w-20 h-8 text-sm"
                  />
                  <span className="text-sm text-muted-foreground">%</span>
                </div>
              </div>
            </div>
          )}

          <div className="pt-6">
            <Button onClick={handleSave} className="w-full gap-2">
              <Save className="h-4 w-4" />
              Save Preferences
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
