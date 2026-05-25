import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const orders = [
  { id: "#CS-1001", customer: "Carlos V.", date: "2026-05-20", total: "$780", status: "Delivered" },
  { id: "#CS-1002", customer: "Jamie R.", date: "2026-05-21", total: "$2,450", status: "Shipped" },
  { id: "#CS-1003", customer: "Priya M.", date: "2026-05-22", total: "$890", status: "Processing" },
  { id: "#CS-1004", customer: "Alex K.", date: "2026-05-23", total: "$12,999", status: "Processing" },
  { id: "#CS-1005", customer: "Sam T.", date: "2026-05-24", total: "$59", status: "Delivered" },
];

export default function OrdersPage() {
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">Orders</h2>
      <Card className="bg-white/5 border-white/10 backdrop-blur-md">
        <CardHeader>
          <CardTitle>All Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-300">
              <thead className="text-xs text-gray-400 uppercase bg-white/5">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-white/10">
                    <td className="px-4 py-3 font-mono">{order.id}</td>
                    <td className="px-4 py-3">{order.customer}</td>
                    <td className="px-4 py-3">{order.date}</td>
                    <td className="px-4 py-3">{order.total}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          order.status === "Delivered"
                            ? "bg-green-500/20 text-green-400"
                            : order.status === "Shipped"
                            ? "bg-blue-500/20 text-blue-400"
                            : "bg-yellow-500/20 text-yellow-400"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
