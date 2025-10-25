import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, FileText, TrendingUp, History, User, LogOut, BarChart3 } from "lucide-react";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isBettor = user.role === "bettor";
  const [, setLocation] = useLocation();
  
  const { data: wallet } = useQuery<any>({
    queryKey: ["/api/wallet"],
    enabled: isBettor, // Only fetch wallet for bettors in header
  });

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setLocation("/login");
  };

  // Custom sidebar width for betting application - wider for better content display
  const style = {
    "--sidebar-width": "15rem", // 240px
    "--sidebar-width-icon": "4rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1">
          <header className="flex items-center justify-between p-4 border-b border-border bg-background">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <h1 className="text-lg font-semibold" data-testid="text-header-title">Dashboard</h1>
            </div>
            
            {isBettor && (
              <div className="flex items-center gap-6">
                <span className="text-center" data-testid="text-welcome">
                  Welcome to BetPro
                </span>
                {wallet && (
                  <div className="flex items-center gap-4 text-sm font-mono" data-testid="text-header-balance">
                    <span>
                      B: <span className="font-semibold text-green-600">
                        {parseFloat(wallet.cashBalance || "0").toLocaleString()}
                      </span>
                    </span>
                    <span>|</span>
                    <span>
                      L: <span className="font-semibold text-red-600">
                        -{parseFloat(wallet.exposure || "0").toLocaleString()}
                      </span>
                    </span>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger className="flex items-center gap-1 hover:text-primary transition-colors cursor-pointer" data-testid="button-user-menu">
                        <span className="text-muted-foreground">{user.username}</span>
                        <ChevronDown className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem onClick={() => setLocation("/statement")} data-testid="menu-statement">
                          <FileText className="mr-2 h-4 w-4" />
                          Statement
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setLocation("/result")} data-testid="menu-result">
                          <BarChart3 className="mr-2 h-4 w-4" />
                          Result
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setLocation("/profit-loss")} data-testid="menu-profit-loss">
                          <TrendingUp className="mr-2 h-4 w-4" />
                          Profit Loss
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setLocation("/bet-history")} data-testid="menu-bet-history">
                          <History className="mr-2 h-4 w-4" />
                          Bet History
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setLocation("/profile")} data-testid="menu-profile">
                          <User className="mr-2 h-4 w-4" />
                          Profile
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handleLogout} className="text-red-600" data-testid="menu-logout">
                          <LogOut className="mr-2 h-4 w-4" />
                          Logout
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                )}
              </div>
            )}
          </header>
          <main className="flex-1 overflow-auto p-6 bg-background">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
