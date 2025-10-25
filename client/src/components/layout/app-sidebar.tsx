import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  FileText,
  Lock,
  Star,
  Trophy,
  Circle,
  LogOut,
  BarChart3,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";

export function AppSidebar() {
  const [location] = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const { data: wallet } = useQuery<any>({
    queryKey: ["/api/wallet"],
  });

  const roleColors = {
    owner: "bg-role-owner text-role-owner-foreground",
    admin: "bg-role-admin text-role-admin-foreground",
    supermaster: "bg-role-supermaster text-role-supermaster-foreground",
    bettor: "bg-primary text-primary-foreground",
    // Backward compatibility: treat legacy "master" as "admin"
    master: "bg-role-admin text-role-admin-foreground",
  };

  const isBettor = user.role === "bettor";

  // Admin/Owner menu items
  const adminMenuItems = [
    { title: "Dashboard", url: "/", icon: LayoutDashboard },
    { title: "Users", url: "/users", icon: Users },
    { title: "Current Position", url: "/position", icon: TrendingUp },
    { title: "Ledger", url: "/ledger", icon: FileText },
    { title: "Reports", url: "/report", icon: BarChart3 },
    { title: "Bet Lock", url: "/lock", icon: Lock },
  ];

  // Bettor menu items (simpler menu)
  const bettorMenuItems = [
    { title: "Dashboard", url: "/", icon: LayoutDashboard },
    { title: "Current Position", url: "/position", icon: TrendingUp },
    { title: "All Sports", url: "/all-sports", icon: Trophy },
  ];

  const mainMenuItems = isBettor ? bettorMenuItems : adminMenuItems;

  const casinoItems = [
    { title: "Star Casino Teenpatti", url: "/casino/star", icon: Star },
    { title: "World Casino Teenpatti", url: "/casino/world-teenpatti", icon: Trophy },
    { title: "World Casino Poker", url: "/casino/world-poker", icon: Trophy },
    { title: "World Casino Virtual Games", url: "/casino/world-virtual", icon: Trophy },
    { title: "World Casino Roulette", url: "/casino/world-roulette", icon: Trophy },
    { title: "American Roulette", url: "/casino/american-roulette", icon: Trophy },
  ];

  const sportsItems = [
    { title: "Soccer", url: "/sports/soccer", icon: Circle, color: "text-green-500" },
    { title: "Tennis", url: "/sports/tennis", icon: Circle, color: "text-blue-500" },
    { title: "Cricket", url: "/sports/cricket", icon: Circle, color: "text-primary" },
    { title: "Horse Race", url: "/sports/horse", icon: Circle, color: "text-orange-500" },
    { title: "Greyhound", url: "/sports/greyhound", icon: Circle, color: "text-purple-500" },
    { title: "Sports Book", url: "/sports/sports-book", icon: Trophy, color: "text-yellow-500" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-md bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-lg">BP</span>
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-sidebar-foreground">BetPro</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-sidebar-foreground/70">{user.username}</span>
              <Badge className={`text-[10px] px-1.5 py-0 ${roleColors[user.role as keyof typeof roleColors]}`}>
                {user.role?.toUpperCase()}
              </Badge>
            </div>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-${item.title.toLowerCase().replace(" ", "-")}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Sports - Show first for bettors */}
        <SidebarGroup>
          <SidebarGroupLabel>Sports</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {sportsItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-${item.title.toLowerCase().replace(/ /g, "-")}`}
                  >
                    <Link href={item.url}>
                      <item.icon className={`h-4 w-4 ${item.color || ""}`} />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Casino */}
        <SidebarGroup>
          <SidebarGroupLabel>Casino</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {casinoItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-${item.title.toLowerCase().replace(/ /g, "-")}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span className="text-xs">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border">
        {/* Wallet Display */}
        {wallet && (
          <div className="mb-3 p-3 bg-sidebar-accent rounded-md space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs text-sidebar-foreground/70">Credit:</span>
              <span className="text-sm font-mono font-semibold text-sidebar-foreground">
                ₹{parseFloat(wallet.creditAvailable || "0").toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-sidebar-foreground/70">Cash:</span>
              <span className="text-sm font-mono font-semibold text-sidebar-foreground">
                ₹{parseFloat(wallet.cashBalance || "0").toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-sidebar-border">
              <span className="text-xs text-sidebar-foreground/70">Exposure:</span>
              <span className="text-sm font-mono font-semibold text-orange-500">
                ₹{parseFloat(wallet.exposure || "0").toLocaleString()}
              </span>
            </div>
          </div>
        )}

        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleLogout} data-testid="button-logout">
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
