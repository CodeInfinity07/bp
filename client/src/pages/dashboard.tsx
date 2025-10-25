import { useQuery } from "@tanstack/react-query";
import type { Event } from "@shared/schema";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, RefreshCw } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data: events, refetch } = useQuery<Event[]>({
    queryKey: ['/api/events'],
  });

  // Group events by sport type
  const groupedEvents = events?.reduce((acc, event) => {
    if (!acc[event.sportType]) {
      acc[event.sportType] = [];
    }
    acc[event.sportType].push(event);
    return acc;
  }, {} as Record<string, Event[]>) || {};

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Search functionality
  };

  const sportSections = [
    { key: 'soccer', title: 'Soccer', fallbackEvent: 'Austria v San Marino / Match Odds', fallbackAmount: '1,244,958' },
    { key: 'tennis', title: 'Tennis', fallbackEvent: 'Rinderknech v F Auger-Aliassime / Match Odds', fallbackAmount: '16,023' },
    { key: 'cricket', title: 'Cricket', fallbackEvent: 'Pakistan v South Africa / Match Odds', fallbackAmount: '0' },
    { key: 'horse', title: 'Horse Racing', fallbackEvent: 'Cloncurry (AU)', fallbackAmount: '0' },
    { key: 'greyhound', title: 'Greyhound', fallbackEvent: 'The Gardens (AU)', fallbackAmount: '0' },
  ];

  return (
    <div className="space-y-6 p-6">
      {/* Search Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Users
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
            <Input
              type="search"
              placeholder="Username"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search-user"
            />
            <Button type="submit" data-testid="button-search-user">
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Sport Highlights */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle>Sport Highlights</CardTitle>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => refetch()}
            data-testid="button-refresh"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {sportSections.map((sport) => (
            <div key={sport.key}>
              <h3 className="text-lg font-semibold mb-3">{sport.title}</h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Event</TableHead>
                    <TableHead className="w-[150px] text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {groupedEvents[sport.key] && groupedEvents[sport.key].length > 0 ? (
                    groupedEvents[sport.key].map((event) => (
                      <TableRow key={event.id}>
                        <TableCell>
                          <Link 
                            href={`/markets/${sport.key}/${event.id}`}
                            className="text-primary hover:underline font-medium"
                            data-testid={`link-event-${event.id}`}
                          >
                            {event.name}
                            {event.isLive && (
                              <Badge variant="destructive" className="ml-2">
                                LIVE
                              </Badge>
                            )}
                          </Link>
                        </TableCell>
                        <TableCell 
                          className="text-right font-mono text-green-600"
                          data-testid={`text-amount-${event.id}`}
                        >
                          0
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell>
                        <Link 
                          href={`/markets/${sport.key}`}
                          className="text-primary hover:underline font-medium"
                        >
                          {sport.fallbackEvent}
                        </Link>
                      </TableCell>
                      <TableCell className="text-right font-mono text-green-600">
                        {sport.fallbackAmount}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
