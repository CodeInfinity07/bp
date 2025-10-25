import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { useState } from "react";

interface BetSelection {
  runner: string;
  odds: number;
  type: "back" | "lay";
  market: string;
}

interface BetSlipProps {
  selection: BetSelection | null;
  onClose: () => void;
  onSubmit: (stake: number) => void;
}

export function BetSlip({ selection, onClose, onSubmit }: BetSlipProps) {
  const [stake, setStake] = useState<string>("");
  
  if (!selection) return null;

  const stakeNum = parseFloat(stake) || 0;
  const profit = selection.type === "back" 
    ? stakeNum * (selection.odds - 1)
    : stakeNum;
  const liability = selection.type === "lay"
    ? stakeNum * (selection.odds - 1)
    : 0;

  const quickStakes = [100000, 200000, 300000, 400000];
  const increments = [1000, 5000, 10000, 25000];

  const handleSubmit = () => {
    if (stakeNum > 0) {
      onSubmit(stakeNum);
    }
  };

  return (
    <Card className="sticky top-4">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm">Bet Slip</CardTitle>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={onClose}
          data-testid="button-close-betslip"
        >
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Chart Placeholder */}
        <div className="h-32 bg-gradient-to-br from-blue-900 to-blue-950 rounded-md p-4">
          <div className="text-xs text-white/70 mb-2">Yet to bat</div>
          <div className="flex items-end justify-between h-20">
            {[10, 15, 12, 18, 25, 20, 30, 28, 35, 32].map((height, i) => (
              <div
                key={i}
                className="w-2 bg-cyan-400 rounded-t"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>

        {/* Bet Details */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Bet for</span>
            <span className="font-medium">{selection.runner}</span>
          </div>
          
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Odds</span>
            <div className="flex items-center gap-2">
              <Badge 
                variant={selection.type === "back" ? "default" : "destructive"}
                className="text-xs"
              >
                {selection.type.toUpperCase()}
              </Badge>
              <span className="font-mono font-bold">{selection.odds}</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Stake</span>
            <Input
              type="number"
              value={stake}
              onChange={(e) => setStake(e.target.value)}
              placeholder="0"
              className="w-24 h-8 text-right font-mono"
              data-testid="input-stake"
            />
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Profit</span>
            <span className="font-mono text-green-600 dark:text-green-400">
              {profit.toFixed(2)}
            </span>
          </div>

          {selection.type === "lay" && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Liability</span>
              <span className="font-mono text-red-600 dark:text-red-400">
                {liability.toFixed(2)}
              </span>
            </div>
          )}
        </div>

        {/* Quick Stakes */}
        <div className="space-y-2">
          <div className="grid grid-cols-4 gap-1">
            {quickStakes.map((amount) => (
              <Button
                key={amount}
                variant="outline"
                size="sm"
                className="text-xs h-8"
                onClick={() => setStake(amount.toString())}
                data-testid={`button-stake-${amount}`}
              >
                {(amount / 1000).toFixed(0)}K
              </Button>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-1">
            {increments.map((amount) => (
              <Button
                key={amount}
                variant="outline"
                size="sm"
                className="text-xs h-8"
                onClick={() => setStake((prev) => ((parseFloat(prev) || 0) + amount).toString())}
                data-testid={`button-increment-${amount}`}
              >
                +{(amount / 1000).toFixed(0)}K
              </Button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setStake("")}
            data-testid="button-clear-stake"
          >
            Clear
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            data-testid="button-close-stake"
          >
            Close
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={handleSubmit}
            disabled={stakeNum === 0}
            data-testid="button-submit-bet"
            className="bg-green-600 hover:bg-green-700"
          >
            Submit
          </Button>
        </div>

        {/* Edit Bet Sizes */}
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-xs text-muted-foreground hover:text-foreground"
          data-testid="button-edit-bet-sizes"
        >
          Edit Bet Sizes
        </Button>
      </CardContent>
    </Card>
  );
}
