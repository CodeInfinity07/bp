import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, Printer, FileDown, FileSpreadsheet } from "lucide-react";
import { format } from "date-fns";
import { Transaction } from "@shared/schema";
import { cn } from "@/lib/utils";

export default function LedgerPage() {
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();

  const { data: transactions, isLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions", startDate?.toISOString(), endDate?.toISOString()],
  });

  const transactionTypeColors: Record<string, string> = {
    deposit: "bg-green-600/10 text-green-600 border-green-600/20",
    withdraw: "bg-red-600/10 text-red-600 border-red-600/20",
    bet_placed: "bg-blue-600/10 text-blue-600 border-blue-600/20",
    bet_won: "bg-green-600/10 text-green-600 border-green-600/20",
    bet_lost: "bg-red-600/10 text-red-600 border-red-600/20",
    commission: "bg-orange-600/10 text-orange-600 border-orange-600/20",
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    if (!transactions || transactions.length === 0) {
      return;
    }

    // Create CSV content
    const headers = ["Date & Time", "Type", "Wallet", "Description", "Amount", "Balance Before", "Balance After"];
    const csvRows = [headers.join(",")];

    transactions.forEach((txn) => {
      const row = [
        `"${new Date(txn.createdAt).toLocaleString()}"`,
        `"${txn.type.replace("_", " ").toUpperCase()}"`,
        `"${txn.walletType.toUpperCase()}"`,
        `"${txn.description}"`,
        parseFloat(txn.amount).toFixed(2),
        parseFloat(txn.balanceBefore).toFixed(2),
        parseFloat(txn.balanceAfter).toFixed(2),
      ];
      csvRows.push(row.join(","));
    });

    // Download CSV
    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ledger-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleExportPDF = () => {
    if (!transactions || transactions.length === 0) {
      return;
    }

    // Create printable HTML content
    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Transaction Ledger</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #00b181; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
            th { background-color: #00b181; color: white; }
            tr:nth-child(even) { background-color: #f9f9f9; }
            .amount-positive { color: green; }
            .amount-negative { color: red; }
          </style>
        </head>
        <body>
          <h1>BetPro Transaction Ledger</h1>
          <p><strong>Report Generated:</strong> ${new Date().toLocaleString()}</p>
          <table>
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Type</th>
                <th>Wallet</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Balance Before</th>
                <th>Balance After</th>
              </tr>
            </thead>
            <tbody>
              ${transactions
                .map(
                  (txn) => `
                <tr>
                  <td>${new Date(txn.createdAt).toLocaleString()}</td>
                  <td>${txn.type.replace("_", " ").toUpperCase()}</td>
                  <td>${txn.walletType.toUpperCase()}</td>
                  <td>${txn.description}</td>
                  <td class="${parseFloat(txn.amount) >= 0 ? "amount-positive" : "amount-negative"}">
                    ${parseFloat(txn.amount) >= 0 ? "+" : ""}₹${parseFloat(txn.amount).toFixed(2)}
                  </td>
                  <td>₹${parseFloat(txn.balanceBefore).toFixed(2)}</td>
                  <td>₹${parseFloat(txn.balanceAfter).toFixed(2)}</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </body>
      </html>
    `;

    // Open print dialog
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Transaction Ledger</h1>
          <p className="text-muted-foreground mt-1">
            View and export transaction history
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Date Range Filters */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "justify-start text-left font-normal",
                  !startDate && "text-muted-foreground"
                )}
                data-testid="button-start-date"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {startDate ? format(startDate, "PPP") : "Start Date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={startDate}
                onSelect={setStartDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "justify-start text-left font-normal",
                  !endDate && "text-muted-foreground"
                )}
                data-testid="button-end-date"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {endDate ? format(endDate, "PPP") : "End Date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={endDate}
                onSelect={setEndDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          {/* Export Buttons */}
          <Button variant="outline" onClick={handlePrint} data-testid="button-print">
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
          <Button variant="outline" onClick={handleExportExcel} data-testid="button-export-excel">
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Excel
          </Button>
          <Button variant="outline" onClick={handleExportPDF} data-testid="button-export-pdf">
            <FileDown className="h-4 w-4 mr-2" />
            PDF
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading transactions...</div>
          ) : !transactions || transactions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No transactions found for the selected period.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Wallet</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Balance Before</TableHead>
                    <TableHead className="text-right">Balance After</TableHead>
                    <TableHead className="text-right">Running Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((txn) => (
                    <TableRow key={txn.id} data-testid={`row-transaction-${txn.id}`}>
                      <TableCell className="font-mono text-xs">
                        {new Date(txn.createdAt).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`text-xs ${transactionTypeColors[txn.type] || ""}`}
                        >
                          {txn.type.replace("_", " ").toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">
                          {txn.walletType.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{txn.description}</TableCell>
                      <TableCell className={cn(
                        "text-right font-mono font-semibold",
                        parseFloat(txn.amount) >= 0 ? "text-green-600" : "text-red-600"
                      )}>
                        {parseFloat(txn.amount) >= 0 ? "+" : ""}₹{parseFloat(txn.amount).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        ₹{parseFloat(txn.balanceBefore).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        ₹{parseFloat(txn.balanceAfter).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold">
                        ₹{parseFloat(txn.balanceAfter).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
