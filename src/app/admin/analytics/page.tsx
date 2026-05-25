import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">Analytics</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white/5 border-white/10 backdrop-blur-md col-span-1 lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue over time</CardTitle>
          </CardHeader>
          <CardContent className="h-64 flex items-center justify-center text-gray-500">
            Chart placeholder — install recharts to visualize
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10 backdrop-blur-md">
          <CardHeader>
            <CardTitle>Top Products</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-gray-300">
            <p>1. Modular 20ft Container House — 42 units</p>
            <p>2. Pop-Up Cabin Tent — 38 units</p>
            <p>3. Deluxe Pop-Up Dining Shelter — 12 units</p>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10 backdrop-blur-md">
          <CardHeader>
            <CardTitle>Traffic Sources</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-gray-300">
            <p>Organic Search — 55%</p>
            <p>Social Media — 30%</p>
            <p>Email — 15%</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
