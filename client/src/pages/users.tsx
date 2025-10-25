import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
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
import { Plus, ArrowUpCircle, ArrowDownCircle, Eye, Lock, Unlock } from "lucide-react";
import { UserWithWallet } from "@shared/schema";
import { CreateUserDialog } from "@/components/users/create-user-dialog.tsx";
import { DepositDialog } from "@/components/users/deposit-dialog.tsx";
import { WithdrawDialog } from "@/components/users/withdraw-dialog.tsx";

export default function UsersPage() {
  const [, setLocation] = useLocation();
  const [createOpen, setCreateOpen] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithWallet | null>(null);

  const { data: users, isLoading } = useQuery<UserWithWallet[]>({
    queryKey: ["/api/users"],
  });

  const roleColors = {
    owner: "bg-role-owner text-role-owner-foreground",
    admin: "bg-role-admin text-role-admin-foreground",
    supermaster: "bg-role-supermaster text-role-supermaster-foreground",
    bettor: "bg-primary text-primary-foreground",
    // Backward compatibility: treat legacy "master" as "admin"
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

  // Check if user can have downline members
  const canHaveDownline = (role: string) => {
    return role === "owner" || role === "admin" || role === "supermaster" || role === "master";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">User Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage users, wallets, and permissions
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)} data-testid="button-create-user">
          <Plus className="h-4 w-4 mr-2" />
          Create User
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Users</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading users...</div>
          ) : !users || users.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No users found. Create your first user to get started.</p>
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
                      <TableCell className="text-right font-mono font-semibold">
                        ₹{parseFloat(user.wallet?.cashBalance || "0").toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-mono text-orange-600">
                        ₹{parseFloat(user.wallet?.exposure || "0").toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeposit(user);
                            }}
                            data-testid={`button-deposit-${user.id}`}
                          >
                            <ArrowDownCircle className="h-4 w-4 text-green-600" />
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
                            <ArrowUpCircle className="h-4 w-4 text-red-600" />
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
