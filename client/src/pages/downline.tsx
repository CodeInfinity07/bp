import { useState } from "react";
import { useParams, useLocation } from "wouter";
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
import { Plus, ArrowUpCircle, ArrowDownCircle, Eye, Lock, Unlock, ArrowLeft } from "lucide-react";
import { UserWithWallet } from "@shared/schema";
import { CreateUserDialog } from "@/components/users/create-user-dialog.tsx";
import { DepositDialog } from "@/components/users/deposit-dialog.tsx";
import { WithdrawDialog } from "@/components/users/withdraw-dialog.tsx";

export default function DownlinePage() {
  const { userId } = useParams();
  const [, setLocation] = useLocation();
  const [createOpen, setCreateOpen] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithWallet | null>(null);

  const { data: users, isLoading } = useQuery<UserWithWallet[]>({
    queryKey: [`/api/users/downline/${userId}`],
  });

  const { data: currentUser } = useQuery<any>({
    queryKey: [`/api/users/${userId}`],
  });

  const handleBack = () => {
    // If current user has a parent and parent is not the owner, go to parent's downline
    // Otherwise go back to main users page
    if (currentUser?.parentId) {
      setLocation(`/users/downline/${currentUser.parentId}`);
    } else {
      setLocation("/users");
    }
  };

  const roleColors = {
    owner: "bg-role-owner text-role-owner-foreground",
    admin: "bg-role-admin text-role-admin-foreground",
    supermaster: "bg-role-supermaster text-role-supermaster-foreground",
    bettor: "bg-primary text-primary-foreground",
    master: "bg-role-admin text-role-admin-foreground",
  };

  const handleDeposit = (user: UserWithWallet) => {
    setSelectedUser(user);
    setDepositOpen(true);
  };

  const handleWithdraw = (user: UserWithWallet) => {
    setSelectedUser(user);
    setWithdrawOpen(true);
  };

  const handleViewDownline = (user: UserWithWallet) => {
    setLocation(`/users/downline/${user.id}`);
  };

  const canHaveDownline = (role: string) => {
    return role === "owner" || role === "admin" || role === "supermaster" || role === "master";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleBack}
          data-testid="button-back"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-foreground" data-testid="text-page-title">
              User Management
            </h1>
            <p className="text-muted-foreground mt-1" data-testid="text-parent-username">
              {currentUser ? `Viewing downline of: ${currentUser.username}` : 'Loading...'}
            </p>
          </div>
          <Button onClick={() => setCreateOpen(true)} data-testid="button-create-user">
            <Plus className="h-4 w-4 mr-2" />
            Create User
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Downline Users</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading users...</div>
          ) : !users || users.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No downline users found. Create your first downline user to get started.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Username</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Credit Limit</TableHead>
                    <TableHead className="text-right">Credit Available</TableHead>
                    <TableHead className="text-right">Cash Balance</TableHead>
                    <TableHead className="text-right">Exposure</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow 
                      key={user.id} 
                      data-testid={`row-user-${user.id}`}
                      className={canHaveDownline(user.role) ? "cursor-pointer hover-elevate" : ""}
                      onClick={() => canHaveDownline(user.role) && handleViewDownline(user)}
                    >
                      <TableCell className="font-medium">{user.username}</TableCell>
                      <TableCell>
                        <Badge className={`text-xs ${roleColors[user.role as keyof typeof roleColors]}`}>
                          {user.role.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.isActive ? "default" : "secondary"} className="text-xs">
                          {user.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        ₹{parseFloat(user.wallet?.creditLimit || "0").toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold text-primary">
                        ₹{parseFloat(user.wallet?.creditAvailable || "0").toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        ₹{parseFloat(user.wallet?.cashBalance || "0").toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-mono text-destructive">
                        ₹{parseFloat(user.wallet?.exposure || "0").toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeposit(user);
                            }}
                            data-testid={`button-deposit-${user.id}`}
                          >
                            <ArrowUpCircle className="h-4 w-4 text-green-600" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleWithdraw(user);
                            }}
                            data-testid={`button-withdraw-${user.id}`}
                          >
                            <ArrowDownCircle className="h-4 w-4 text-red-600" />
                          </Button>
                          {canHaveDownline(user.role) && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewDownline(user);
                              }}
                              data-testid={`button-view-downline-${user.id}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                            data-testid={`button-toggle-status-${user.id}`}
                          >
                            {user.isActive ? (
                              <Lock className="h-4 w-4 text-red-600" />
                            ) : (
                              <Unlock className="h-4 w-4 text-green-600" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <CreateUserDialog open={createOpen} onOpenChange={setCreateOpen} />
      {selectedUser && (
        <>
          <DepositDialog
            open={depositOpen}
            onOpenChange={setDepositOpen}
            user={selectedUser}
          />
          <WithdrawDialog
            open={withdrawOpen}
            onOpenChange={setWithdrawOpen}
            user={selectedUser}
          />
        </>
      )}
    </div>
  );
}
