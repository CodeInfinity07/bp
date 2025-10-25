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
import { TrendingUp, TrendingDown } from "lucide-react";

export default function ProfitLossPage() {
  const { data: bets, isLoading } = useQuery<any[]>({
    queryKey: ["/api/bets/my"],
  });

  // Calculate profit/loss summary
  const calculateProfitLoss = () => {
    if (!bets) return { total: 0, won: 0, lost: 0, pending: 0 };

    const settled = bets.filter((bet) => bet.settledAmount);
    const total = settled.reduce((sum, bet) => sum + parseFloat(bet.settledAmount || "0"), 0);
    const won = settled
      .filter((bet) => parseFloat(bet.settledAmount || "0") > 0)
      .reduce((sum, bet) => sum + parseFloat(bet.settledAmount || "0"), 0);
    const lost = settled
      .filter((bet) => parseFloat(bet.settledAmount || "0") < 0)
      .reduce((sum, bet) => sum + parseFloat(bet.settledAmount || "0"), 0);
    const pending = bets.filter((bet) => bet.status === "pending" || bet.status === "matched").length;

    return { total, won, lost, pending };
  };

  // Group by event
  const groupByEvent = () => {
    if (!bets) return [];

    const eventMap = new Map<string, any[]>();
    bets.forEach((bet) => {
      const eventId = bet.eventId || "unknown";
      if (!eventMap.has(eventId)) {
        eventMap.set(eventId, []);
      }
      eventMap.get(eventId)!.push(bet);
    });

    return Array.from(eventMap.entries()).map(([eventId, eventBets]) => {
      const settled = eventBets.filter((bet) => bet.settledAmount);
      const profitLoss = settled.reduce((sum, bet) => sum + parseFloat(bet.settledAmount || "0"), 0);
      return {
        eventId,
        eventName: eventBets[0]?.selectionName?.split(" ")[0] || eventId,
        betsCount: eventBets.length,
        settledCount: settled.length,
        profitLoss,
      };
    });
  };

  const summary = calculateProfitLoss();
  const eventGroups = groupByEvent();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold" data-testid="text-profit-loss-title">Profit Loss</h1>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader className="bg-black">
            <CardTitle className="text-sm text-white">Total P/L</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              {summary.total >= 0 ? (
                <TrendingUp className="h-5 w-5 text-green-600" />
              ) : (
                <TrendingDown className="h-5 w-5 text-red-600" />
              )}
              <span
                className={`text-2xl font-mono font-bold ${
                  summary.total >= 0 ? "text-green-600" : "text-red-600"
                }`}
                data-testid="text-total-pl"
              >
                {summary.total >= 0 ? "+" : ""}
                {summary.total.toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="bg-black">
            <CardTitle className="text-sm text-white">Total Won</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <span className="text-2xl font-mono font-bold text-green-600" data-testid="text-total-won">
              +{summary.won.toLocaleString()}
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="bg-black">
            <CardTitle className="text-sm text-white">Total Lost</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <span className="text-2xl font-mono font-bold text-red-600" data-testid="text-total-lost">
              {summary.lost.toLocaleString()}
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="bg-black">
            <CardTitle className="text-sm text-white">Pending Bets</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <span className="text-2xl font-mono font-bold" data-testid="text-pending-bets">
              {summary.pending}
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Event-wise P/L */}
      <Card>
        <CardHeader className="bg-black">
          <CardTitle className="text-white">Event-wise Profit/Loss</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading profit/loss data...</div>
          ) : eventGroups.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No settled bets found</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead className="text-right">Total Bets</TableHead>
                  <TableHead className="text-right">Settled</TableHead>
                  <TableHead className="text-right">Profit/Loss</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {eventGroups.map((event) => (
                  <TableRow key={event.eventId} data-testid={`row-event-${event.eventId}`}>
                    <TableCell className="font-medium">{event.eventName}</TableCell>
                    <TableCell className="text-right font-mono">{event.betsCount}</TableCell>
                    <TableCell className="text-right font-mono">{event.settledCount}</TableCell>
                    <TableCell className="text-right font-mono font-semibold">
                      <span className={event.profitLoss >= 0 ? "text-green-600" : "text-red-600"}>
                        {event.profitLoss >= 0 ? "+" : ""}
                        {event.profitLoss.toLocaleString()}
                      </span>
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
