import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const users = [
  { name: "Jamie R.", email: "jamie@example.com", role: "Customer", joined: "2026-01-10" },
  { name: "Priya M.", email: "priya@shop.com", role: "Customer", joined: "2025-11-05" },
  { name: "Carlos V.", email: "carlos@surf.co", role: "Customer", joined: "2026-03-18" },
  { name: "Admin User", email: "admin@chelleshock.com", role: "Admin", joined: "2025-06-01" },
];

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">Users</h2>
      <Card className="bg-white/5 border-white/10 backdrop-blur-md">
        <CardHeader>
          <CardTitle>All Users</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {users.map((user) => (
            <div key={user.email} className="flex items-center justify-between py-2 border-b border-white/10 last:border-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-pink-500 flex items-center justify-center text-sm font-bold">
                  {user.name.charAt(0)}
                </div>
                <div>
                  <p className="font-medium">{user.name}</p>
                  <p className="text-xs text-gray-400">{user.email}</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs bg-white/10 px-2 py-1 rounded-full">{user.role}</span>
                <p className="text-xs text-gray-500 mt-1">Joined {user.joined}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
