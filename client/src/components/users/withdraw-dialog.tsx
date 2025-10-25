import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { UserWithWallet } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface WithdrawDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserWithWallet;
}

export function WithdrawDialog({ open, onOpenChange, user }: WithdrawDialogProps) {
  const { toast } = useToast();
  const [amount, setAmount] = useState("");
  const [walletType, setWalletType] = useState<"credit" | "cash">("cash");

  const withdrawMutation = useMutation({
    mutationFn: async (data: { userId: string; amount: number; walletType: "credit" | "cash" }) => {
      return await apiRequest("POST", "/api/wallet/withdraw", data);
    },
    onSuccess: () => {
      // Invalidate all user-related queries (main users page and all downline pages)
      queryClient.invalidateQueries({ 
        predicate: (query) => 
          Array.isArray(query.queryKey) && 
          typeof query.queryKey[0] === 'string' && 
          query.queryKey[0].startsWith('/api/users')
      });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      toast({
        title: "Success",
        description: `Withdrew ₹${amount} from ${user.username}'s ${walletType} wallet`,
      });
      setAmount("");
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to withdraw",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount greater than 0",
        variant: "destructive",
      });
      return;
    }

    const availableBalance = walletType === "cash"
      ? parseFloat(user.wallet?.cashBalance || "0")
      : parseFloat(user.wallet?.creditAvailable || "0");

    if (amountNum > availableBalance) {
      toast({
        title: "Insufficient Balance",
        description: `Available balance: ₹${availableBalance.toLocaleString()}`,
        variant: "destructive",
      });
      return;
    }

    withdrawMutation.mutate({
      userId: user.id,
      amount: amountNum,
      walletType,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>Withdraw Funds</DialogTitle>
          <DialogDescription>
            Withdraw funds from {user.username}'s wallet
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Wallet Type</Label>
            <Select value={walletType} onValueChange={(v: "credit" | "cash") => setWalletType(v)}>
              <SelectTrigger data-testid="select-withdraw-wallet-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cash">Cash Wallet</SelectItem>
                <SelectItem value="credit">Credit Wallet</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="withdraw-amount">Amount (₹)</Label>
            <Input
              id="withdraw-amount"
              type="number"
              step="0.01"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              data-testid="input-withdraw-amount"
              required
            />
          </div>

          {/* Current Balances */}
          <div className="p-3 bg-muted rounded-md space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Current Cash:</span>
              <span className="font-mono font-semibold">
                ₹{parseFloat(user.wallet?.cashBalance || "0").toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Current Credit:</span>
              <span className="font-mono font-semibold">
                ₹{parseFloat(user.wallet?.creditAvailable || "0").toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel-withdraw"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={withdrawMutation.isPending}
              data-testid="button-submit-withdraw"
            >
              {withdrawMutation.isPending ? "Withdrawing..." : "Withdraw"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
