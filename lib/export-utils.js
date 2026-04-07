import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";

/**
 * Export transactions as CSV file download
 */
export function exportToCSV(transactions, accountName = "transactions") {
  const headers = [
    "Date",
    "Description",
    "Category",
    "Type",
    "Amount",
    "Recurring",
    "Recurring Interval",
  ];

  const rows = transactions.map((t) => [
    format(new Date(t.date), "yyyy-MM-dd"),
    `"${(t.description || "").replace(/"/g, '""')}"`,
    t.category,
    t.type,
    t.amount,
    t.isRecurring ? "Yes" : "No",
    t.recurringInterval || "-",
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.setAttribute("href", url);
  link.setAttribute(
    "download",
    `${accountName}_${format(new Date(), "yyyy-MM-dd")}.csv`
  );
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Export transactions as PDF file download
 */
export async function exportToPDF(
  transactions,
  accountName = "Transactions",
  accountBalance = 0
) {
  const { default: jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");

  const doc = new jsPDF();

  // Title
  doc.setFontSize(20);
  doc.setTextColor(37, 99, 235); // blue-600
  doc.text("Wealthify", 14, 20);

  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text(`${accountName} — Transaction Report`, 14, 30);

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated on ${format(new Date(), "PPP")}`, 14, 37);
  doc.text(`Account Balance: ${formatCurrency(accountBalance)}`, 14, 43);

  // Summary stats
  const totalIncome = transactions
    .filter((t) => t.type === "INCOME")
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const totalExpense = transactions
    .filter((t) => t.type === "EXPENSE")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text(`Total Income: ${formatCurrency(totalIncome)}`, 14, 52);
  doc.text(`Total Expenses: ${formatCurrency(totalExpense)}`, 14, 58);
  doc.text(
    `Net: ${formatCurrency(totalIncome - totalExpense)}`,
    14,
    64
  );

  // Table
  const tableData = transactions.map((t) => [
    format(new Date(t.date), "MMM dd, yyyy"),
    t.description || "-",
    t.category,
    t.type,
    `${t.type === "EXPENSE" ? "-" : "+"}${formatCurrency(t.amount)}`,
  ]);

  autoTable(doc, {
    head: [["Date", "Description", "Category", "Type", "Amount"]],
    body: tableData,
    startY: 70,
    styles: {
      fontSize: 8,
      cellPadding: 3,
    },
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: 255,
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250],
    },
    columnStyles: {
      4: { halign: "right" },
    },
  });

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Page ${i} of ${pageCount} — Wealthify Financial Report`,
      doc.internal.pageSize.getWidth() / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: "center" }
    );
  }

  doc.save(
    `${accountName}_report_${format(new Date(), "yyyy-MM-dd")}.pdf`
  );
}
