import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ArrowUpCircle, ArrowDownCircle } from "lucide-react";

export default function StatementPage() {
  const { data: transactions, isLoading } = useQuery<any[]>({
    queryKey: ["/api/transactions"],
  });

  const { data: wallet } = useQuery<any>({
    queryKey: ["/api/wallet"],
  });

  const getTransactionIcon = (type: string) => {
    if (type === "deposit" || type === "credit_deposit") {
      return <ArrowDownCircle className="h-4 w-4 text-green-600" />;
    }
    return <ArrowUpCircle className="h-4 w-4 text-red-600" />;
  };

  const getTransactionBadge = (type: string) => {
    const typeMap: Record<string, string> = {
      deposit: "Deposit",
      withdraw: "Withdraw",
      credit_deposit: "Credit Deposit",
      credit_withdraw: "Credit Withdraw",
      bet_placed: "Bet Placed",
      bet_won: "Bet Won",
      bet_lost: "Bet Lost",
    };
    return typeMap[type] || type;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold" data-testid="text-statement-title">Statement</h1>
      </div>

      {/* Current Balance */}
      {wallet && (
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardHeader className="bg-black">
              <CardTitle className="text-sm text-white">Credit Wallet</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Credit Limit:</span>
                  <span className="font-mono font-semibold">
                    {parseFloat(wallet.creditLimit || "0").toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Credit Available:</span>
                  <span className="font-mono font-semibold text-green-600">
                    {parseFloat(wallet.creditAvailable || "0").toLocaleString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="bg-black">
              <CardTitle className="text-sm text-white">Cash Wallet</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Cash Balance:</span>
                  <span className="font-mono font-semibold text-green-600">
                    {parseFloat(wallet.cashBalance || "0").toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Exposure:</span>
                  <span className="font-mono font-semibold text-red-600">
                    -{parseFloat(wallet.exposure || "0").toLocaleString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Transactions Table */}
      <Card>
        <CardHeader className="bg-black">
          <CardTitle className="text-white">Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading transactions...</div>
          ) : !transactions || transactions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No transactions found</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Balance Before</TableHead>
                  <TableHead className="text-right">Balance After</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((txn) => (
                  <TableRow key={txn.id} data-testid={`row-transaction-${txn.id}`}>
                    <TableCell className="font-mono text-sm">
                      {format(new Date(txn.createdAt), "dd MMM yyyy HH:mm")}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getTransactionIcon(txn.type)}
                        <Badge variant="outline">{getTransactionBadge(txn.type)}</Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{txn.description || "-"}</TableCell>
                    <TableCell className="text-right font-mono font-semibold">
                      <span className={parseFloat(txn.amount) >= 0 ? "text-green-600" : "text-red-600"}>
                        {parseFloat(txn.amount) >= 0 ? "+" : ""}
                        {parseFloat(txn.amount).toLocaleString()}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm text-muted-foreground">
                      {parseFloat(txn.balanceBefore || "0").toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm">
                      {parseFloat(txn.balanceAfter || "0").toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
