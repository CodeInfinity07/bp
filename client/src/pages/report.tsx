import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Transaction } from "@shared/schema";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { FileSpreadsheet, FileText, Calendar, Filter, RotateCcw } from "lucide-react";
import { Link } from "wouter";

export default function ReportPage() {
  const [dateFrom, setDateFrom] = useState(new Date().toISOString().split('T')[0]);
  const [dateTo, setDateTo] = useState(new Date().toISOString().split('T')[0]);
  const [reportType, setReportType] = useState('book-detail');

  const { data: transactions, isLoading } = useQuery<Transaction[]>({
    queryKey: ['/api/transactions', dateFrom, dateTo],
  });

  const reportTypes = [
    { id: 'book-detail', label: 'Book Detail' },
    { id: 'book-detail-2', label: 'Book Detail 2' },
    { id: 'daily-pl', label: 'Daily PL' },
    { id: 'daily', label: 'Daily Report' },
    { id: 'final-sheet', label: 'Final Sheet' },
    { id: 'commission', label: 'Commission Report' },
  ];

  const handleReset = () => {
    const today = new Date().toISOString().split('T')[0];
    setDateFrom(today);
    setDateTo(today);
  };

  return (
    <div className="space-y-6 p-6">
      {/* Report Type Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Report Type
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {reportTypes.map((type) => (
              <Button
                key={type.id}
                variant={reportType === type.id ? "default" : "outline"}
                onClick={() => setReportType(type.id)}
                data-testid={`button-${type.id}`}
              >
                {type.label}
              </Button>
            ))}
            <Button variant="outline" data-testid="link-accounts" asChild>
              <Link href="/users">
                Accounts
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Date Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Report Filter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <div className="flex-1 w-full">
                <label className="text-sm font-medium mb-2 block">From Date</label>
                <Input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  data-testid="input-date-from"
                />
              </div>
              <span className="text-muted-foreground hidden sm:block mt-7">—</span>
              <div className="flex-1 w-full">
                <label className="text-sm font-medium mb-2 block">To Date</label>
                <Input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  data-testid="input-date-to"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button data-testid="button-apply-filter">
                <Filter className="h-4 w-4 mr-2" />
                Apply Filter
              </Button>
              <Button variant="outline" onClick={handleReset} data-testid="button-reset-filter">
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transaction Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>Account Ledger</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" data-testid="button-export-excel">
              <FileSpreadsheet className="h-4 w-4 mr-2" />
              Export Excel
            </Button>
            <Button variant="outline" size="sm" data-testid="button-export-pdf">
              <FileText className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" />
              <p className="mt-2 text-sm text-muted-foreground">Loading...</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table data-testid="table-transactions">
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Debit</TableHead>
                    <TableHead className="text-right">Credit</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions && transactions.length > 0 ? (
                    transactions.map((transaction) => (
                      <TableRow key={transaction.id} data-testid={`row-transaction-${transaction.id}`}>
                        <TableCell data-testid={`text-date-${transaction.id}`}>
                          {format(new Date(transaction.createdAt!), 'MM/dd/yyyy HH:mm:ss')}
                        </TableCell>
                        <TableCell data-testid={`text-description-${transaction.id}`}>
                          {transaction.description || '-'}
                        </TableCell>
                        <TableCell data-testid={`text-type-${transaction.id}`}>
                          <Badge variant={
                            transaction.type === 'deposit' || transaction.type === 'bet_won' ? 'default' :
                            transaction.type === 'withdraw' || transaction.type === 'bet_lost' ? 'destructive' :
                            'secondary'
                          }>
                            {transaction.type.replace('_', ' ').toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono text-destructive" data-testid={`text-debit-${transaction.id}`}>
                          {Number(transaction.amount) < 0 ? Math.abs(Number(transaction.amount)).toFixed(2) : '-'}
                        </TableCell>
                        <TableCell className="text-right font-mono text-green-600" data-testid={`text-credit-${transaction.id}`}>
                          {Number(transaction.amount) > 0 ? Number(transaction.amount).toFixed(2) : '-'}
                        </TableCell>
                        <TableCell className="text-right font-mono font-semibold" data-testid={`text-balance-${transaction.id}`}>
                          {Number(transaction.balanceAfter).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground">
                        No transactions found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
