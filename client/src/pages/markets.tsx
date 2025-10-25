import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, Circle, Lock } from "lucide-react";
import { MarketWithOdds, SportType } from "@shared/schema";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";

export default function MarketsPage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const routeSport = params.sport as SportType || "cricket";
  const [selectedSport, setSelectedSport] = useState<SportType>(routeSport);

  // Update selected sport when route changes
  useEffect(() => {
    setSelectedSport(routeSport);
  }, [routeSport]);
  
  const [selectedBets, setSelectedBets] = useState<Array<{
    marketId: string;
    selection: string;
    type: "back" | "lay";
    odds: number;
    stake: number;
  }>>([]);

  // Fetch regular markets for non-cricket sports
  const { data: markets, isLoading: marketsLoading } = useQuery<MarketWithOdds[]>({
    queryKey: ["/api/markets", selectedSport],
    enabled: selectedSport !== "cricket",
  });

  // Fetch cricket games from external API
  const { data: cricketData, isLoading: cricketLoading } = useQuery<any>({
    queryKey: ['/api/cricket/games'],
    enabled: selectedSport === "cricket",
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const handleBetClick = (
    marketId: string,
    selection: string,
    type: "back" | "lay",
    odds: number
  ) => {
    const existingBet = selectedBets.find(
      (b) => b.marketId === marketId && b.selection === selection && b.type === type
    );

    if (existingBet) {
      // Remove bet if already selected
      setSelectedBets(selectedBets.filter(
        (b) => !(b.marketId === marketId && b.selection === selection && b.type === type)
      ));
    } else {
      // Add new bet
      setSelectedBets([...selectedBets, {
        marketId,
        selection,
        type,
        odds,
        stake: 100,
      }]);
    }
  };

  const sports = [
    { id: "cricket" as SportType, name: "Cricket", icon: Circle },
    { id: "tennis" as SportType, name: "Tennis", icon: Circle },
    { id: "soccer" as SportType, name: "Soccer", icon: Circle },
    { id: "horse_racing" as SportType, name: "Horse Racing", icon: Circle },
    { id: "greyhound" as SportType, name: "Greyhound", icon: Circle },
  ];

  // Parse cricket data
  const parseCricketData = () => {
    if (!cricketData?.data?.t1) return [];
    
    const allSports = Array.isArray(cricketData.data.t1) ? cricketData.data.t1 : [];
    const cricketSport = allSports.find((sport: any) => sport.name === "Cricket" || sport.etid === 4);
    
    if (!cricketSport || !Array.isArray(cricketSport.children)) return [];
    
    // Return tournaments with their matches
    return cricketSport.children.map((tournament: any) => ({
      id: tournament.cid,
      name: tournament.name,
      matches: Array.isArray(tournament.children) ? tournament.children.map((match: any) => ({
        id: match.gmid,
        name: match.name,
        etid: match.etid,
        iscc: match.iscc
      })) : []
    }));
  };

  const cricketTournaments = selectedSport === "cricket" ? parseCricketData() : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Live Markets</h1>
          <p className="text-muted-foreground mt-1">
            Place bets on live sports events
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-status-online/10 text-status-online border-status-online/20">
            <Circle className="h-2 w-2 mr-1 fill-current" />
            Live
          </Badge>
        </div>
      </div>

      {/* Sports Tabs */}
      <Tabs value={selectedSport} onValueChange={(v) => {
        setSelectedSport(v as SportType);
        setLocation(`/sports/${v}`);
      }}>
        <TabsList className="w-full justify-start">
          {sports.map((sport) => (
            <TabsTrigger key={sport.id} value={sport.id} data-testid={`tab-${sport.id}`}>
              <sport.icon className="h-4 w-4 mr-2" />
              {sport.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Cricket Tab - Show matches from external API */}
        <TabsContent value="cricket" className="space-y-4">
          {cricketLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading cricket matches...</div>
          ) : cricketTournaments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No cricket matches available at the moment.</p>
            </div>
          ) : (
            cricketTournaments.map((tournament: any) => (
              <Card key={tournament.id} data-testid={`card-tournament-${tournament.id}`}>
                <CardHeader>
                  <CardTitle className="text-lg">{tournament.name}</CardTitle>
                  <Badge variant="outline" className="w-fit">
                    {tournament.matches.length} {tournament.matches.length === 1 ? 'match' : 'matches'}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {tournament.matches.map((match: any) => (
                      <Button
                        key={match.id}
                        variant="ghost"
                        className="w-full justify-between p-3 h-auto hover-elevate"
                        onClick={() => setLocation(`/sports/cricket/match/${match.id}`)}
                        data-testid={`match-${match.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <Circle className="h-2 w-2 fill-primary text-primary" />
                          <span className="font-medium text-left">{match.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {match.iscc === 2 && (
                            <Badge variant="destructive" className="text-xs">
                              LIVE
                            </Badge>
                          )}
                          {match.iscc === 1 && (
                            <Badge variant="outline" className="text-xs">
                              IN PLAY
                            </Badge>
                          )}
                        </div>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* Other Sports Tabs */}
        {sports.filter(s => s.id !== "cricket").map((sport) => (
          <TabsContent key={sport.id} value={sport.id} className="space-y-4">
            {marketsLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading markets...</div>
            ) : !markets || markets.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No active markets available for {sport.name}.</p>
              </div>
            ) : (
              markets.map((market) => (
                <Card key={market.id} data-testid={`card-market-${market.id}`}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-lg">{market.name}</CardTitle>
                    <Badge variant={market.status === "open" ? "default" : "secondary"} className="text-xs">
                      {market.status === "suspended" && <Lock className="h-3 w-3 mr-1" />}
                      {market.status.toUpperCase()}
                    </Badge>
                  </CardHeader>
                  <CardContent>
                    {/* Odds Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="border-b border-border">
                            <th className="text-left py-2 px-2 text-sm font-medium">Runner</th>
                            <th className="text-center py-2 px-2 text-sm font-medium w-32" colSpan={3}>
                              <span className="text-back-odds-foreground">Back (Bet For)</span>
                            </th>
                            <th className="text-center py-2 px-2 text-sm font-medium w-32" colSpan={3}>
                              <span className="text-lay-odds-foreground">Lay (Bet Against)</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {market.runners?.map((runner, idx) => (
                            <tr key={idx} className="border-b border-border last:border-b-0">
                              <td className="py-2 px-2 font-medium">{runner.name}</td>
                              
                              {/* Back Odds (Blue - Betting For) */}
                              {runner.backOdds?.slice(0, 3).map((odds: any, i: number) => (
                                <td key={`back-${i}`} className="p-1">
                                  <Button
                                    variant="ghost"
                                    className={cn(
                                      "w-full h-auto p-2 bg-back-odds text-back-odds-foreground hover:bg-back-odds/80 border border-back-odds-border",
                                      "flex flex-col items-center justify-center"
                                    )}
                                    onClick={() => handleBetClick(market.id, runner.name, "back", odds.price)}
                                    disabled={market.status !== "open"}
                                    data-testid={`button-back-${market.id}-${runner.name}-${i}`}
                                  >
                                    <span className="text-sm font-bold font-mono">{odds.price.toFixed(2)}</span>
                                    <span className="text-xs opacity-70">₹{odds.size}</span>
                                  </Button>
                                </td>
                              ))}
                              
                              {/* Lay Odds (Pink - Betting Against) */}
                              {runner.layOdds?.slice(0, 3).map((odds: any, i: number) => (
                                <td key={`lay-${i}`} className="p-1">
                                  <Button
                                    variant="ghost"
                                    className={cn(
                                      "w-full h-auto p-2 bg-lay-odds text-lay-odds-foreground hover:bg-lay-odds/80 border border-lay-odds-border",
                                      "flex flex-col items-center justify-center"
                                    )}
                                    onClick={() => handleBetClick(market.id, runner.name, "lay", odds.price)}
                                    disabled={market.status !== "open"}
                                    data-testid={`button-lay-${market.id}-${runner.name}-${i}`}
                                  >
                                    <span className="text-sm font-bold font-mono">{odds.price.toFixed(2)}</span>
                                    <span className="text-xs opacity-70">₹{odds.size}</span>
                                  </Button>
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        ))}
      </Tabs>

      {/* Betting Slip */}
      {selectedBets.length > 0 && (
        <Card className="fixed bottom-4 right-4 w-80 shadow-lg border-2 border-primary">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <span>Bet Slip ({selectedBets.length})</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedBets([])}
                data-testid="button-clear-bets"
              >
                Clear All
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {selectedBets.map((bet, idx) => (
              <div key={idx} className="p-2 bg-muted rounded-md space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{bet.selection}</span>
                  <Badge className={bet.type === "back" ? "bg-back-odds-foreground" : "bg-lay-odds-foreground"}>
                    {bet.type.toUpperCase()}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Odds:</span>
                  <span className="text-sm font-mono font-bold">{bet.odds.toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Stake:</span>
                  <input
                    type="number"
                    value={bet.stake}
                    onChange={(e) => {
                      const newBets = [...selectedBets];
                      newBets[idx].stake = parseFloat(e.target.value) || 0;
                      setSelectedBets(newBets);
                    }}
                    className="flex-1 px-2 py-1 text-sm font-mono border border-border rounded bg-background"
                    data-testid={`input-stake-${idx}`}
                  />
                </div>
              </div>
            ))}
            <Button className="w-full" data-testid="button-place-bets">
              <TrendingUp className="h-4 w-4 mr-2" />
              Place Bets
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
