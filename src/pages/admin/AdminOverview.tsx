import { FileText, Users, ShoppingCart, TrendingUp } from "lucide-react";

const stats = [
  { label: "Total Notes", value: "0", icon: FileText, color: "text-primary" },
  { label: "Total Users", value: "0", icon: Users, color: "text-success" },
  { label: "Total Sales", value: "₹0", icon: ShoppingCart, color: "text-accent-foreground" },
  { label: "This Month", value: "₹0", icon: TrendingUp, color: "text-primary" },
];

export default function AdminOverview() {
  return (
    <div>
      <h1 className="mb-8 font-heading text-3xl font-bold">Dashboard Overview</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border/50 bg-card p-6 shadow-card">
            <stat.icon className={`mb-3 h-8 w-8 ${stat.color}`} />
            <div className="text-2xl font-heading font-bold">{stat.value}</div>
            <div className="text-sm text-muted-foreground">{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
