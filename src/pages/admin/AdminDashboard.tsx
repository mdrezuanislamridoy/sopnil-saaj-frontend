import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, ShoppingBag, DollarSign, Package } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAdminStore } from '../../store/adminStore';
import { Skeleton } from '../../components/ui/skeleton';

export default function AdminDashboard() {
  const { stats, loadingStats, fetchDashboardStats } = useAdminStore();

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  if (loadingStats) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  const statsData = [
    { icon: Users, label: 'Total Customers', value: stats?.totalUsers.toString() || '0', change: '+0%', color: 'text-blue-600' },
    { icon: ShoppingBag, label: 'Total Orders', value: stats?.totalOrders.toString() || '0', change: '+8%', color: 'text-green-600' },
    { icon: DollarSign, label: 'Revenue', value: `৳${stats?.totalRevenue || 0}`, change: '+23%', color: 'text-purple-600' },
    { icon: Package, label: 'Products', value: stats?.totalProducts.toString() || '0', change: '+5%', color: 'text-orange-600' },
  ];

  const revenueData = stats?.monthlyRevenue || [];
  const ordersData = stats?.monthlyOrders || [];

  // Check if there's any actual data
  const hasRevenueData = revenueData.some(d => d.revenue && d.revenue > 0);
  const hasOrdersData = ordersData.some(d => d.orders && d.orders > 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Welcome to স্বপ্নিল সাজ Admin Panel</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <stat.icon className={`h-10 w-10 ${stat.color}`} />
                  <span className="text-sm text-green-600 font-medium">{stat.change}</span>
                </div>
                <h3 className="text-3xl font-bold mb-1">{stat.value}</h3>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent>
            {hasRevenueData ? (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="month" 
                      axisLine={{ stroke: '#e5e7eb' }}
                      tickLine={false}
                      tick={{ fill: '#6b7280', fontSize: 12 }}
                      height={40}
                    />
                    <YAxis 
                      axisLine={{ stroke: '#e5e7eb' }}
                      tickLine={false}
                      tick={{ fill: '#6b7280', fontSize: 12 }}
                      width={80}
                      domain={[0, 'auto']}
                      tickFormatter={(value) => `৳${value}`}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        padding: '8px 12px'
                      }}
                      formatter={(value: number) => [`৳${value.toFixed(2)}`, 'Revenue']}
                    />
                    <Bar 
                      dataKey="revenue" 
                      fill="hsl(var(--primary))" 
                      radius={[8, 8, 0, 0]}
                      maxBarSize={50}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No revenue data available yet
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Orders Overview</CardTitle>
          </CardHeader>
          <CardContent>
            {hasOrdersData ? (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ordersData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="month" 
                      axisLine={{ stroke: '#e5e7eb' }}
                      tickLine={false}
                      tick={{ fill: '#6b7280', fontSize: 12 }}
                      height={40}
                    />
                    <YAxis 
                      axisLine={{ stroke: '#e5e7eb' }}
                      tickLine={false}
                      tick={{ fill: '#6b7280', fontSize: 12 }}
                      width={60}
                      allowDecimals={false}
                      domain={[0, 'auto']}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        padding: '8px 12px'
                      }}
                      formatter={(value: number) => [value, 'Orders']}
                    />
                    <Bar 
                      dataKey="orders" 
                      fill="hsl(var(--secondary))" 
                      radius={[8, 8, 0, 0]}
                      maxBarSize={50}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No orders data available yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats?.recentOrders && stats.recentOrders.length > 0 ? stats.recentOrders.map(order => (
              <div key={order.id} className="flex items-center justify-between p-4 border rounded-xl hover:bg-muted/30 transition-colors">
                <div>
                  <p className="font-semibold">{order.shippingName || order.user?.name || `Order #${order.id.slice(-8).toUpperCase()}`}</p>
                  <p className="text-sm text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-primary">৳{order.totalAmount}</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                    order.status === 'DELIVERED' ? 'bg-green-100 text-green-700 border-green-200' : 
                    order.status === 'CANCELLED' ? 'bg-red-100 text-red-700 border-red-200' : 
                    'bg-yellow-100 text-yellow-700 border-yellow-200'
                  }`}>
                    {order.status}
                  </span>
                </div>
              </div>
            )) : (
              <p className="text-center text-muted-foreground py-8">No recent orders</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
