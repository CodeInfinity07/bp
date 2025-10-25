import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock } from "lucide-react";

interface CricketMatch {
  id: string;
  name: string;
  matchTime: string;
  odds?: {
    back1?: string;
    lay1?: string;
    back2?: string;
    lay2?: string;
    backX?: string;
    layX?: string;
  };
}

interface CricketGame {
  id: string;
  name: string;
  child?: CricketMatch[];
}

export default function BettorDashboard() {
  const { data: cricketData, isLoading: cricketLoading } = useQuery<any>({
    queryKey: ['/api/cricket/games'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: wallet } = useQuery<any>({
    queryKey: ["/api/wallet"],
  });

  // Parse cricket games from external API
  // API structure: data.t1 is array of sports, find Cricket sport, then iterate through tournaments and matches
  const allSports = Array.isArray(cricketData?.data?.t1) ? cricketData.data.t1 : [];
  
  // Find the cricket game and extract matches
  const cricketMatches: any[] = [];
  if (Array.isArray(allSports)) {
    // Find the Cricket sport (etid: 4)
    const cricketSport = allSports.find((sport: any) => sport.name === "Cricket" || sport.etid === 4);
    
    if (cricketSport && Array.isArray(cricketSport.children)) {
      // Iterate through tournaments/series
      cricketSport.children.forEach((tournament: any) => {
        if (tournament.children && Array.isArray(tournament.children)) {
          // Add all matches from this tournament
          tournament.children.forEach((match: any) => {
            cricketMatches.push({
              id: match.gmid || match.id,
              name: match.name,
              matchTime: match.matchTime || new Date().toISOString(),
              tournamentName: tournament.name,
              odds: match.odds || {}
            });
          });
        }
      });
    }
  }

  return (
    <div className="space-y-4">
      {/* Balance Header */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Credit</p>
              <p className="text-lg font-mono font-semibold" data-testid="text-credit">
                {wallet ? parseFloat(wallet.creditLimit || "0").toLocaleString() : "0"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Balance</p>
              <p className="text-lg font-mono font-semibold text-green-600" data-testid="text-balance">
                {wallet ? parseFloat(wallet.cashBalance || "0").toLocaleString() : "0"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Liable</p>
              <p className="text-lg font-mono font-semibold text-red-600" data-testid="text-liable">
                {wallet ? parseFloat(wallet.exposure || "0").toLocaleString() : "0"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Bets</p>
              <p className="text-lg font-mono font-semibold" data-testid="text-active-bets">
                0
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cricket Section */}
      <div>
        <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
          <span className="text-primary">Cricket</span>
          {cricketLoading && (
            <Badge variant="outline" className="text-xs">
              Loading...
            </Badge>
          )}
        </h2>

        {cricketLoading ? (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              Loading cricket matches...
            </CardContent>
          </Card>
        ) : cricketMatches.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              No cricket matches available at the moment
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {cricketMatches.slice(0, 10).map((match) => {
              // Parse match time
              const matchDate = match.matchTime ? new Date(match.matchTime) : new Date();
              const isLive = matchDate <= new Date();
              
              return (
                <Card key={match.id} className="hover-elevate" data-testid={`card-match-${match.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg" data-testid={`text-match-name-${match.id}`}>
                            {match.name}
                          </h3>
                          {isLive && (
                            <Badge variant="destructive" className="text-xs">
                              LIVE
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {matchDate.toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {matchDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Betting Odds Section */}
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground mb-2">Team 1</p>
                        <div className="space-y-1">
                          <Button 
                            variant="outline" 
                            className="w-full bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900"
                            data-testid={`button-back-team1-${match.id}`}
                          >
                            <div className="flex flex-col items-center">
                              <span className="text-xs font-semibold">
                                {match.odds?.back1 || "-"}
                              </span>
                              <span className="text-xs text-muted-foreground">-</span>
                            </div>
                          </Button>
                          <Button 
                            variant="outline" 
                            className="w-full bg-pink-50 dark:bg-pink-950 border-pink-200 dark:border-pink-800 hover:bg-pink-100 dark:hover:bg-pink-900"
                            data-testid={`button-lay-team1-${match.id}`}
                          >
                            <div className="flex flex-col items-center">
                              <span className="text-xs font-semibold">
                                {match.odds?.lay1 || "-"}
                              </span>
                              <span className="text-xs text-muted-foreground">-</span>
                            </div>
                          </Button>
                        </div>
                      </div>

                      <div className="text-center">
                        <p className="text-xs text-muted-foreground mb-2">Draw</p>
                        <div className="space-y-1">
                          <Button 
                            variant="outline" 
                            className="w-full bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900"
                            data-testid={`button-back-draw-${match.id}`}
                          >
                            <div className="flex flex-col items-center">
                              <span className="text-xs font-semibold">
                                {match.odds?.backX || "-"}
                              </span>
                              <span className="text-xs text-muted-foreground">-</span>
                            </div>
                          </Button>
                          <Button 
                            variant="outline" 
                            className="w-full bg-pink-50 dark:bg-pink-950 border-pink-200 dark:border-pink-800 hover:bg-pink-100 dark:hover:bg-pink-900"
                            data-testid={`button-lay-draw-${match.id}`}
                          >
                            <div className="flex flex-col items-center">
                              <span className="text-xs font-semibold">
                                {match.odds?.layX || "-"}
                              </span>
                              <span className="text-xs text-muted-foreground">-</span>
                            </div>
                          </Button>
                        </div>
                      </div>

                      <div className="text-center">
                        <p className="text-xs text-muted-foreground mb-2">Team 2</p>
                        <div className="space-y-1">
                          <Button 
                            variant="outline" 
                            className="w-full bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900"
                            data-testid={`button-back-team2-${match.id}`}
                          >
                            <div className="flex flex-col items-center">
                              <span className="text-xs font-semibold">
                                {match.odds?.back2 || "-"}
                              </span>
                              <span className="text-xs text-muted-foreground">-</span>
                            </div>
                          </Button>
                          <Button 
                            variant="outline" 
                            className="w-full bg-pink-50 dark:bg-pink-950 border-pink-200 dark:border-pink-800 hover:bg-pink-100 dark:hover:bg-pink-900"
                            data-testid={`button-lay-team2-${match.id}`}
                          >
                            <div className="flex flex-col items-center">
                              <span className="text-xs font-semibold">
                                {match.odds?.lay2 || "-"}
                              </span>
                              <span className="text-xs text-muted-foreground">-</span>
                            </div>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
