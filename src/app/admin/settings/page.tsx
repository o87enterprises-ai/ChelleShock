import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">Settings</h2>
      <Card className="bg-white/5 border-white/10 backdrop-blur-md max-w-2xl">
        <CardHeader>
          <CardTitle>General</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm text-gray-400 block mb-1">Store Name</label>
            <input
              type="text"
              defaultValue="Chelle Shock"
              className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Admin Email</label>
            <input
              type="email"
              defaultValue="admin@chelleshock.com"
              className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <Button className="bg-cyan-500 hover:bg-cyan-400 text-black">Save changes</Button>
        </CardContent>
      </Card>
    </div>
  );
}
