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

export default function BetHistoryPage() {
  const { data: bets, isLoading } = useQuery<any[]>({
    queryKey: ["/api/bets/my"],
  });

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      pending: { label: "Pending", variant: "secondary" },
      matched: { label: "Matched", variant: "default" },
      won: { label: "Won", variant: "default" },
      lost: { label: "Lost", variant: "destructive" },
      void: { label: "Void", variant: "outline" },
    };
    const config = statusMap[status] || { label: status, variant: "outline" };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold" data-testid="text-bet-history-title">Bet History</h1>
      </div>

      <Card>
        <CardHeader className="bg-black">
          <CardTitle className="text-white">All Bets</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading bet history...</div>
          ) : !bets || bets.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No bets found</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Selection</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Odds</TableHead>
                  <TableHead className="text-right">Stake</TableHead>
                  <TableHead className="text-right">Liability</TableHead>
                  <TableHead className="text-right">Potential Win</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Result</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bets.map((bet) => (
                  <TableRow key={bet.id} data-testid={`row-bet-${bet.id}`}>
                    <TableCell className="font-mono text-sm">
                      {format(new Date(bet.createdAt), "dd MMM yyyy HH:mm")}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{bet.selectionName}</TableCell>
                    <TableCell>
                      <Badge variant={bet.betType === "back" ? "default" : "secondary"}>
                        {bet.betType.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono">{bet.odds}</TableCell>
                    <TableCell className="text-right font-mono font-semibold">
                      {parseFloat(bet.stake).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-mono text-red-600">
                      {parseFloat(bet.liability).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-mono text-green-600">
                      {parseFloat(bet.potentialWin).toLocaleString()}
                    </TableCell>
                    <TableCell>{getStatusBadge(bet.status)}</TableCell>
                    <TableCell className="text-right font-mono font-semibold">
                      {bet.settledAmount ? (
                        <span className={parseFloat(bet.settledAmount) >= 0 ? "text-green-600" : "text-red-600"}>
                          {parseFloat(bet.settledAmount) >= 0 ? "+" : ""}
                          {parseFloat(bet.settledAmount).toLocaleString()}
                        </span>
                      ) : (
                        "-"
                      )}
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
