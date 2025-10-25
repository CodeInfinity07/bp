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
import { CheckCircle2, XCircle } from "lucide-react";

export default function ResultPage() {
  const { data: bets, isLoading } = useQuery<any[]>({
    queryKey: ["/api/bets/my"],
  });

  // Filter only settled bets
  const settledBets = bets?.filter((bet) => bet.status === "won" || bet.status === "lost") || [];

  const getResultIcon = (status: string) => {
    if (status === "won") {
      return <CheckCircle2 className="h-5 w-5 text-green-600" />;
    }
    return <XCircle className="h-5 w-5 text-red-600" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold" data-testid="text-result-title">Results</h1>
      </div>

      <Card>
        <CardHeader className="bg-black">
          <CardTitle className="text-white">Settled Bets Results</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading results...</div>
          ) : settledBets.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No settled bets found</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Selection</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Odds</TableHead>
                  <TableHead className="text-right">Stake</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead className="text-right">P/L</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {settledBets.map((bet) => (
                  <TableRow key={bet.id} data-testid={`row-result-${bet.id}`}>
                    <TableCell className="font-mono text-sm">
                      {bet.settledAt
                        ? format(new Date(bet.settledAt), "dd MMM yyyy HH:mm")
                        : format(new Date(bet.createdAt), "dd MMM yyyy HH:mm")}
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
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getResultIcon(bet.status)}
                        <span className="font-semibold uppercase">{bet.status}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-lg">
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
