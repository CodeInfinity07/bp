import { useParams } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, Trophy } from "lucide-react";

export default function CasinoPage() {
  const params = useParams();
  const casinoType = params.type as string;

  const casinoInfo = {
    star: {
      name: "Star Casino",
      icon: Star,
      color: "text-yellow-500",
    },
    world: {
      name: "World Casino",
      icon: Trophy,
      color: "text-blue-500",
    },
  };

  const info = casinoInfo[casinoType as keyof typeof casinoInfo] || casinoInfo.star;
  const Icon = info.icon;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Icon className={`h-8 w-8 ${info.color}`} />
        <div>
          <h1 className="text-3xl font-semibold text-foreground">{info.name}</h1>
          <p className="text-muted-foreground mt-1">
            Play casino games and manage your casino balance
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Casino Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">₹0</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Today's Win/Loss
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-muted-foreground">₹0</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Games Played
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-muted-foreground">0</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Casino Games</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            <Icon className={`h-16 w-16 mx-auto mb-4 opacity-50 ${info.color}`} />
            <p>Casino games will be available here</p>
            <p className="text-sm mt-2">Coming soon...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
