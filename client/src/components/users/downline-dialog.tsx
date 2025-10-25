import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { UserWithWallet } from "@shared/schema";

interface DownlineDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserWithWallet;
}

export function DownlineDialog({ open, onOpenChange, user }: DownlineDialogProps) {
  const { data: downlineUsers, isLoading } = useQuery<UserWithWallet[]>({
    queryKey: [`/api/users/downline/${user.id}`],
    enabled: open,
  });

  const roleColors = {
    owner: "bg-role-owner text-role-owner-foreground",
    admin: "bg-role-admin text-role-admin-foreground",
    supermaster: "bg-role-supermaster text-role-supermaster-foreground",
    bettor: "bg-primary text-primary-foreground",
    master: "bg-role-admin text-role-admin-foreground",
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Downline Members of {user.username}</DialogTitle>
          <DialogDescription>
            View all direct downline members and their financial details
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Loading downline members...</div>
        ) : !downlineUsers || downlineUsers.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No downline members found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Username</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Share %</TableHead>
                  <TableHead className="text-right">Credit</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                  <TableHead className="text-right">Client P/L</TableHead>
                  <TableHead className="text-right">Exposure</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {downlineUsers.map((downlineUser) => {
                  // Calculate client P/L as cash balance (simplified for now)
                  const clientPL = parseFloat(downlineUser.wallet?.cashBalance || "0");
                  const plColor = clientPL >= 0 ? "text-green-600" : "text-red-600";

                  return (
                    <TableRow key={downlineUser.id} data-testid={`downline-row-${downlineUser.id}`}>
                      <TableCell className="font-medium">{downlineUser.username}</TableCell>
                      <TableCell>
                        <Badge className={`text-xs ${roleColors[downlineUser.role as keyof typeof roleColors]}`}>
                          {downlineUser.role.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={downlineUser.isActive ? "default" : "secondary"} className="text-xs">
                          {downlineUser.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {downlineUser.downlineShare}%
                      </TableCell>
                      <TableCell className="text-right font-mono text-primary">
                        ₹{parseFloat(downlineUser.wallet?.creditAvailable || "0").toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold">
                        ₹{parseFloat(downlineUser.wallet?.cashBalance || "0").toLocaleString()}
                      </TableCell>
                      <TableCell className={`text-right font-mono font-semibold ${plColor}`}>
                        {clientPL >= 0 ? '+' : ''}₹{clientPL.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-mono text-orange-600">
                        ₹{parseFloat(downlineUser.wallet?.exposure || "0").toLocaleString()}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
