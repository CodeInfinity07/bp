import { useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect, useRef } from "react";
import { BetSlip } from "@/components/bet-slip";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface BetSelection {
  runner: string;
  odds: number;
  type: "back" | "lay";
  market: string;
}

export default function CricketMatchPage() {
  const params = useParams();
  const gmid = params.gmid;
  const [selectedTab, setSelectedTab] = useState("all");
  const [betSelection, setBetSelection] = useState<BetSelection | null>(null);
  const [previousData, setPreviousData] = useState<any>(null);
  const [changedOdds, setChangedOdds] = useState<Set<string>>(new Set());
  const flashTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const { data: matchData, isLoading } = useQuery<any>({
    queryKey: ['/api/cricket/game', gmid],
    enabled: !!gmid,
    refetchInterval: 1000, // Refresh every 1 second for live updates
  });

  const { data: userBets = [] } = useQuery<any[]>({
    queryKey: ['/api/bets/my'],
    refetchInterval: 5000,
  });

  const placeBetMutation = useMutation({
    mutationFn: async (betData: any) => {
      return await apiRequest('POST', '/api/bets', betData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bets/my'] });
    },
  });

  // Detect odds changes and trigger yellow flash
  useEffect(() => {
    if (!matchData || !previousData) {
      setPreviousData(matchData);
      return;
    }

    const newChanges = new Set<string>();
    const currentMarkets = Array.isArray(matchData.data) ? matchData.data : [];
    const prevMarkets = Array.isArray(previousData.data) ? previousData.data : [];

    currentMarkets.forEach((market: any, mIdx: number) => {
      const prevMarket = prevMarkets[mIdx];
      if (!prevMarket) return;

      market.section?.forEach((runner: any, rIdx: number) => {
        const prevRunner = prevMarket.section?.[rIdx];
        if (!prevRunner) return;

        runner.odds?.forEach((odds: any) => {
          const prevOdds = prevRunner.odds?.find((o: any) => o.oname === odds.oname);
          if (prevOdds && prevOdds.odds !== odds.odds) {
            newChanges.add(`${market.mid}-${rIdx}-${odds.oname}`);
          }
        });
      });
    });

    if (newChanges.size > 0) {
      // Clear any existing timeout to prevent premature clearing
      if (flashTimeoutRef.current) {
        clearTimeout(flashTimeoutRef.current);
      }
      
      setChangedOdds(newChanges);
      
      // Set new timeout and store reference
      flashTimeoutRef.current = setTimeout(() => {
        setChangedOdds(new Set());
        flashTimeoutRef.current = null;
      }, 1000);
    }

    setPreviousData(matchData);
  }, [matchData]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (flashTimeoutRef.current) {
        clearTimeout(flashTimeoutRef.current);
      }
    };
  }, []);

  if (isLoading && !matchData) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Link href="/sports/cricket">
            <Button variant="ghost" size="sm" data-testid="button-back">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Cricket
            </Button>
          </Link>
        </div>
        <div className="text-center py-12 text-muted-foreground">
          Loading match details...
        </div>
      </div>
    );
  }

  if (!matchData || !matchData.data) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Link href="/sports/cricket">
            <Button variant="ghost" size="sm" data-testid="button-back">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Cricket
            </Button>
          </Link>
        </div>
        <div className="text-center py-12 text-muted-foreground">
          Match not found
        </div>
      </div>
    );
  }

  const markets = Array.isArray(matchData.data) ? matchData.data : [];
  const matchInfo = matchData.matchInfo;
  
  // Get unique market types for tabs, grouping all fancy types
  const rawMarketTypes = markets.map((m: any) => {
    const mname = m.mname || "";
    const gtype = m.gtype || "";
    // Group all fancy types into one
    if (gtype.toLowerCase().includes("fancy")) {
      return "FANCY";
    }
    return mname;
  });
  const marketTypes: string[] = ["all", ...Array.from(new Set(rawMarketTypes))];
  
  // Filter markets based on selected tab
  const filteredMarkets = selectedTab === "all" 
    ? markets 
    : markets.filter((m: any) => {
        const gtype = m.gtype || "";
        if (selectedTab === "FANCY") {
          return gtype.toLowerCase().includes("fancy");
        }
        return m.mname === selectedTab;
      });

  // Helper to get status badge
  const getStatusBadge = () => {
    if (!matchInfo) return null;
    if (matchInfo.iscc === 2) {
      return <Badge variant="destructive">LIVE</Badge>;
    } else if (matchInfo.iscc === 1) {
      return <Badge variant="destructive">INPLAY</Badge>;
    }
    return null;
  };

  // Helper function to get odds by type
  const getOddsByType = (runner: any, type: "back" | "lay") => {
    const oddsArray = runner.odds || [];
    return [1, 2, 3].map(num => {
      const oddsObj = oddsArray.find((o: any) => 
        o.otype === type && o.oname === `${type}${num}`
      );
      return oddsObj || null;
    });
  };

  // Handle bet placement
  const handlePlaceBet = (runner: string, odds: number, type: "back" | "lay", market: string) => {
    setBetSelection({ runner, odds, type, market });
  };

  // Handle bet submission
  const handleSubmitBet = async (stake: number) => {
    if (!betSelection) return;
    
    try {
      await placeBetMutation.mutateAsync({
        gmid,
        marketId: `market-${gmid}`,
        selectionName: betSelection.runner,
        betType: betSelection.type,
        odds: betSelection.odds,
        stake,
      });

      toast({
        title: "Bet Placed Successfully",
        description: `${betSelection.type.toUpperCase()} ${betSelection.runner} @ ${betSelection.odds} for ${stake}`,
      });
      setBetSelection(null);
    } catch (error: any) {
      toast({
        title: "Error Placing Bet",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  // Get match name from matchInfo or use gmid as fallback
  const matchName = matchInfo?.name || `Match ${gmid}`;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Link href="/sports/cricket">
          <Button variant="ghost" size="sm" data-testid="button-back">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Cricket
          </Button>
        </Link>
      </div>

      {/* Match Header with Black Background */}
      <Card className="bg-black text-white border-gray-800">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl" data-testid="text-match-name">
                {matchName}
              </CardTitle>
              <div className="flex items-center gap-3 mt-2 text-sm">
                {matchInfo?.tournament && (
                  <span className="text-gray-400">{matchInfo.tournament}</span>
                )}
                {getStatusBadge()}
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
        {/* Left: Betting Markets */}
        <div className="space-y-4">
          {/* Market Tabs with Black Background */}
          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="w-full justify-start h-auto p-1 bg-black border border-gray-800">
              {marketTypes.map((type: string) => (
                <TabsTrigger 
                  key={type} 
                  value={type}
                  className="text-xs px-4 py-2 data-[state=active]:bg-green-600 data-[state=active]:text-white text-gray-300"
                  data-testid={`tab-${type}`}
                >
                  {type === "all" ? "ALL" : type.replace(/_/g, " ")}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value={selectedTab} className="space-y-4 mt-4">
              {filteredMarkets.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    No betting markets available
                  </CardContent>
                </Card>
              ) : (
                filteredMarkets.map((market: any, mIdx: number) => {
                  const runners = market.section || [];
                  
                  return (
                    <Card key={mIdx} data-testid={`card-market-${market.mid || mIdx}`}>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 gap-2 bg-black text-white border-b border-gray-800">
                        <CardTitle className="text-base font-semibold">
                          {market.mname?.replace(/_/g, " ") || `Market ${mIdx + 1}`}
                          <span className="text-xs text-gray-400 ml-2 font-normal">
                            (Market: {market.gscode})
                          </span>
                        </CardTitle>
                        <Badge 
                          variant={market.status === "OPEN" ? "default" : market.status === "SUSPENDED" ? "destructive" : "secondary"}
                          className="text-xs"
                        >
                          {market.status}
                        </Badge>
                      </CardHeader>
                      <CardContent className="pt-4">
                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse">
                            <thead>
                              <tr className="border-b border-border">
                                <th className="text-left py-2 px-2 text-sm font-medium">Runner</th>
                                <th className="text-center py-2 px-2 text-sm font-semibold" colSpan={3}>
                                  <span className="text-blue-600 dark:text-blue-400">BACK</span>
                                </th>
                                <th className="text-center py-2 px-2 text-sm font-semibold" colSpan={3}>
                                  <span className="text-pink-600 dark:text-pink-400">LAY</span>
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {runners.map((runner: any, runnerIdx: number) => {
                                const backOdds = getOddsByType(runner, "back");
                                const layOdds = getOddsByType(runner, "lay");
                                
                                return (
                                  <tr key={runnerIdx} className="border-b border-border last:border-b-0">
                                    <td className="py-2 px-2 font-medium">
                                      {runner.nat || runner.runner || `Runner ${runnerIdx + 1}`}
                                    </td>
                                    
                                    {/* Back Odds (Blue) */}
                                    {backOdds.map((oddsObj: any, i: number) => {
                                      const changeKey = `${market.mid}-${runnerIdx}-back${i + 1}`;
                                      const isChanged = changedOdds.has(changeKey);
                                      
                                      return (
                                        <td key={`back-${i}`} className="p-1">
                                          <Button
                                            variant="ghost"
                                            className={cn(
                                              "w-full h-auto p-2 bg-blue-50 dark:bg-blue-950 text-blue-900 dark:text-blue-100",
                                              "border border-blue-200 dark:border-blue-800",
                                              "hover:bg-blue-100 dark:hover:bg-blue-900",
                                              "flex flex-col items-center justify-center min-w-[60px] transition-all",
                                              isChanged && "animate-pulse bg-yellow-200 dark:bg-yellow-600"
                                            )}
                                            disabled={market.status !== "OPEN" || !oddsObj}
                                            onClick={() => oddsObj && handlePlaceBet(
                                              runner.nat || runner.runner,
                                              oddsObj.odds,
                                              "back",
                                              market.mname
                                            )}
                                            data-testid={`button-back-${runnerIdx}-${i}`}
                                          >
                                            {oddsObj ? (
                                              <>
                                                <span className="text-sm font-bold font-mono">{oddsObj.odds}</span>
                                                <span className="text-xs opacity-70">
                                                  {(oddsObj.size / 1000).toFixed(1)}K
                                                </span>
                                              </>
                                            ) : (
                                              <span className="text-sm">-</span>
                                            )}
                                          </Button>
                                        </td>
                                      );
                                    })}
                                    
                                    {/* Lay Odds (Pink) */}
                                    {layOdds.map((oddsObj: any, i: number) => {
                                      const changeKey = `${market.mid}-${runnerIdx}-lay${i + 1}`;
                                      const isChanged = changedOdds.has(changeKey);
                                      
                                      return (
                                        <td key={`lay-${i}`} className="p-1">
                                          <Button
                                            variant="ghost"
                                            className={cn(
                                              "w-full h-auto p-2 bg-pink-50 dark:bg-pink-950 text-pink-900 dark:text-pink-100",
                                              "border border-pink-200 dark:border-pink-800",
                                              "hover:bg-pink-100 dark:hover:bg-pink-900",
                                              "flex flex-col items-center justify-center min-w-[60px] transition-all",
                                              isChanged && "animate-pulse bg-yellow-200 dark:bg-yellow-600"
                                            )}
                                            disabled={market.status !== "OPEN" || !oddsObj}
                                            onClick={() => oddsObj && handlePlaceBet(
                                              runner.nat || runner.runner,
                                              oddsObj.odds,
                                              "lay",
                                              market.mname
                                            )}
                                            data-testid={`button-lay-${runnerIdx}-${i}`}
                                          >
                                            {oddsObj ? (
                                              <>
                                                <span className="text-sm font-bold font-mono">{oddsObj.odds}</span>
                                                <span className="text-xs opacity-70">
                                                  {(oddsObj.size / 1000).toFixed(1)}K
                                                </span>
                                              </>
                                            ) : (
                                              <span className="text-sm">-</span>
                                            )}
                                          </Button>
                                        </td>
                                      );
                                    })}
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Right: Bet Slip or Info Sidebar */}
        <div className="space-y-4">
          {betSelection ? (
            <BetSlip
              selection={betSelection}
              onClose={() => setBetSelection(null)}
              onSubmit={handleSubmitBet}
            />
          ) : (
            <>
              {/* Open Bets */}
              <Card>
                <CardHeader className="bg-black text-white border-b border-gray-800">
                  <CardTitle className="text-sm">Open Bets ({userBets.filter((b: any) => b.status === 'pending').length})</CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  {userBets.filter((b: any) => b.status === 'pending').length > 0 ? (
                    <div className="space-y-2">
                      <div className="grid grid-cols-3 gap-2 text-xs font-medium border-b pb-2">
                        <span>Runner</span>
                        <span className="text-right">Odds</span>
                        <span className="text-right">Stake</span>
                      </div>
                      {userBets.filter((b: any) => b.status === 'pending').map((bet: any) => (
                        <div key={bet.id} className="grid grid-cols-3 gap-2 text-xs">
                          <span className="truncate">{bet.selectionName}</span>
                          <span className="text-right font-mono">{parseFloat(bet.odds).toFixed(2)}</span>
                          <span className="text-right font-mono">{parseFloat(bet.stake).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-muted-foreground text-center py-4">
                      Click on odds to place a bet
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Matched Bets */}
              <Card>
                <CardHeader className="bg-black text-white border-b border-gray-800">
                  <CardTitle className="text-sm">Matched Bets ({userBets.filter((b: any) => b.status === 'matched').length})</CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  {userBets.filter((b: any) => b.status === 'matched').length > 0 ? (
                    <div className="space-y-2">
                      <div className="grid grid-cols-3 gap-2 text-xs font-medium border-b pb-2">
                        <span>Runner</span>
                        <span className="text-right">Price</span>
                        <span className="text-right">Size</span>
                      </div>
                      {userBets.filter((b: any) => b.status === 'matched').map((bet: any) => (
                        <div key={bet.id} className="grid grid-cols-3 gap-2 text-xs">
                          <span className="truncate">{bet.selectionName}</span>
                          <span className="text-right font-mono">{parseFloat(bet.odds).toFixed(2)}</span>
                          <span className="text-right font-mono">{parseFloat(bet.stake).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-muted-foreground text-center py-4">
                      No matched bets
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Related Events */}
              <Card>
                <CardHeader className="bg-black text-white border-b border-gray-800">
                  <CardTitle className="text-sm">Related Events</CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="space-y-3">
                    <div className="text-xs space-y-1">
                      <div className="font-medium">Today</div>
                      <div className="text-muted-foreground">14:30</div>
                      <div>Australia W v South Africa W</div>
                    </div>
                    <div className="text-xs space-y-1">
                      <div className="font-medium">Tomorrow</div>
                      <div className="text-muted-foreground">6:00</div>
                      <div>New Zealand v England</div>
                    </div>
                    <div className="text-xs space-y-1">
                      <div className="font-medium">Tomorrow</div>
                      <div className="text-muted-foreground">10:30</div>
                      <div>England W v New Zealand W</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
