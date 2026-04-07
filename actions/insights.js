"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function getFinancialInsights() {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
    });

    if (!user) throw new Error("User not found");

    // Get last 90 days of transactions
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const transactions = await db.transaction.findMany({
      where: {
        userId: user.id,
        date: { gte: ninetyDaysAgo },
      },
      orderBy: { date: "desc" },
    });

    if (transactions.length === 0) {
      return {
        success: true,
        data: {
          insights: [
            "Start tracking your expenses to get personalized insights!",
            "Add your first transaction to begin your financial journey.",
            "Set up a budget to help manage your spending effectively.",
          ],
          summary: "No transaction data available yet.",
          savingsTip: "Begin by recording all your daily expenses.",
          riskLevel: "low",
        },
      };
    }

    // Calculate stats - handle both Prisma Decimal and regular numbers
    const getAmount = (t) => {
      if (typeof t.amount === "object" && t.amount !== null && typeof t.amount.toNumber === "function") {
        return t.amount.toNumber();
      }
      return parseFloat(t.amount.toString());
    };

    const totalIncome = transactions
      .filter((t) => t.type === "INCOME")
      .reduce((sum, t) => sum + getAmount(t), 0);

    const totalExpense = transactions
      .filter((t) => t.type === "EXPENSE")
      .reduce((sum, t) => sum + getAmount(t), 0);

    const categoryBreakdown = transactions
      .filter((t) => t.type === "EXPENSE")
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + getAmount(t);
        return acc;
      }, {});

    const monthlyData = transactions.reduce((acc, t) => {
      const month = new Date(t.date).toLocaleString("default", {
        month: "short",
        year: "numeric",
      });
      if (!acc[month]) acc[month] = { income: 0, expense: 0 };
      if (t.type === "INCOME") acc[month].income += getAmount(t);
      else acc[month].expense += getAmount(t);
      return acc;
    }, {});

    // Try to use Gemini AI
    try {
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      
      // Try different model names for compatibility
      let model;
      try {
        model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      } catch {
        try {
          model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
        } catch {
          model = genAI.getGenerativeModel({ model: "gemini-pro" });
        }
      }

      const prompt = `
        You are a personal financial advisor AI. Analyze this financial data and provide actionable insights.
        
        Financial Summary (Last 90 Days):
        - Total Income: ₹${totalIncome.toFixed(2)}
        - Total Expenses: ₹${totalExpense.toFixed(2)}
        - Net Savings: ₹${(totalIncome - totalExpense).toFixed(2)}
        - Savings Rate: ${totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome * 100).toFixed(1) : 0}%
        
        Expense Categories: ${Object.entries(categoryBreakdown)
          .map(([cat, amt]) => `${cat}: ₹${amt.toFixed(2)}`)
          .join(", ")}
        
        Monthly Trend: ${Object.entries(monthlyData)
          .map(([m, d]) => `${m}: Income ₹${d.income.toFixed(2)}, Expense ₹${d.expense.toFixed(2)}`)
          .join(" | ")}
        
        Respond ONLY with valid JSON in this exact format (no markdown, no code blocks):
        {"insights": ["insight 1", "insight 2", "insight 3", "insight 4"], "summary": "A brief 2-sentence summary of financial health", "savingsTip": "One specific actionable tip to save more money", "riskLevel": "low", "topCategory": "The highest expense category name", "monthlyAvgExpense": 0}
      `;

      const result = await model.generateContent(prompt);
      const response = result.response;
      const text = response.text();
      const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();

      const parsed = JSON.parse(cleanedText);
      return { success: true, data: parsed };
    } catch (aiError) {
      console.error("AI generation failed, using fallback:", aiError.message);
      
      // Fallback: generate insights without AI
      const topCategory = Object.entries(categoryBreakdown).sort((a, b) => b[1] - a[1])[0];
      const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome * 100).toFixed(1) : 0;
      const monthlyAvg = totalExpense / Math.max(Object.keys(monthlyData).length, 1);
      
      return {
        success: true,
        data: {
          insights: [
            `Your savings rate is ${savingsRate}% over the last 90 days.`,
            `Your highest expense category is "${topCategory?.[0] || "N/A"}" at ₹${topCategory?.[1]?.toFixed(0) || 0}.`,
            `You had ${transactions.length} transactions in the last 90 days.`,
            totalExpense > totalIncome 
              ? "⚠️ You're spending more than you earn. Consider reviewing expenses."
              : "✅ You're spending within your income. Keep it up!",
          ],
          summary: `Over the last 90 days, you earned ₹${totalIncome.toFixed(0)} and spent ₹${totalExpense.toFixed(0)}. Your net savings is ₹${(totalIncome - totalExpense).toFixed(0)}.`,
          savingsTip: topCategory 
            ? `Review your "${topCategory[0]}" spending (₹${topCategory[1].toFixed(0)}) — it's your biggest expense category.`
            : "Start tracking expenses to find savings opportunities.",
          riskLevel: totalExpense > totalIncome ? "high" : totalExpense > totalIncome * 0.8 ? "medium" : "low",
          topCategory: topCategory?.[0] || "N/A",
          monthlyAvgExpense: Math.round(monthlyAvg),
        },
      };
    }
  } catch (error) {
    console.error("Error in getFinancialInsights:", error);
    throw new Error("Failed to generate financial insights");
  }
}
