import { useEffect } from "react";
import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/app-layout";
import NotFound from "@/pages/not-found";
import LoginPage from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import BettorDashboard from "@/pages/bettor-dashboard";
import UsersPage from "@/pages/users";
import CricketMatchPage from "@/pages/cricket-match";
import DownlinePage from "@/pages/downline";
import LedgerPage from "@/pages/ledger";
import MarketsPage from "@/pages/markets";
import PositionPage from "@/pages/position";
import LockPage from "@/pages/lock";
import CasinoPage from "@/pages/casino";
import ReportPage from "@/pages/report";
import StatementPage from "@/pages/statement";
import ResultPage from "@/pages/result";
import ProfitLossPage from "@/pages/profit-loss";
import BetHistoryPage from "@/pages/bet-history";
import ProfilePage from "@/pages/profile";
import { wsClient } from "@/lib/websocket";

// Protected Route Component
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const token = localStorage.getItem("token");
  
  useEffect(() => {
    if (token) {
      // Connect WebSocket when authenticated
      wsClient.connect();
      
      return () => {
        // Disconnect on unmount
        wsClient.disconnect();
      };
    }
  }, [token]);
  
  if (!token) {
    return <Redirect to="/login" />;
  }
  
  return (
    <AppLayout>
      <Component />
    </AppLayout>
  );
}

// Dashboard Route - shows different dashboard based on user role
function DashboardRoute() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isBettor = user.role === "bettor";
  
  return <ProtectedRoute component={isBettor ? BettorDashboard : Dashboard} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={LoginPage} />
      <Route path="/" component={DashboardRoute} />
      <Route path="/users">
        {() => <ProtectedRoute component={UsersPage} />}
      </Route>
      <Route path="/users/downline/:userId">
        {() => <ProtectedRoute component={DownlinePage} />}
      </Route>
      <Route path="/position">
        {() => <ProtectedRoute component={PositionPage} />}
      </Route>
      <Route path="/ledger">
        {() => <ProtectedRoute component={LedgerPage} />}
      </Route>
      <Route path="/report">
        {() => <ProtectedRoute component={ReportPage} />}
      </Route>
      <Route path="/lock">
        {() => <ProtectedRoute component={LockPage} />}
      </Route>
      <Route path="/casino/:type">
        {() => <ProtectedRoute component={CasinoPage} />}
      </Route>
      <Route path="/sports/cricket/match/:gmid">
        {() => <ProtectedRoute component={CricketMatchPage} />}
      </Route>
      <Route path="/sports/:sport">
        {() => <ProtectedRoute component={MarketsPage} />}
      </Route>
      <Route path="/statement">
        {() => <ProtectedRoute component={StatementPage} />}
      </Route>
      <Route path="/result">
        {() => <ProtectedRoute component={ResultPage} />}
      </Route>
      <Route path="/profit-loss">
        {() => <ProtectedRoute component={ProfitLossPage} />}
      </Route>
      <Route path="/bet-history">
        {() => <ProtectedRoute component={BetHistoryPage} />}
      </Route>
      <Route path="/profile">
        {() => <ProtectedRoute component={ProfilePage} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
