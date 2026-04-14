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
      <div className="space-y-6 md:space-y-8">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 md:h-32" />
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

  const hasRevenueData = revenueData.some(d => d.revenue && d.revenue > 0);
  const hasOrdersData = ordersData.some(d => d.orders && d.orders > 0);

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold mb-1 md:mb-2">Dashboard</h1>
        <p className="text-sm md:text-base text-muted-foreground">Welcome to স্বপ্নিল সাজ Admin Panel</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {statsData.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardContent className="p-4 md:p-6">
                <div className="flex items-center justify-between mb-3 md:mb-4">
                  <stat.icon className={`h-8 w-8 md:h-10 md:w-10 ${stat.color}`} />
                  <span className="text-xs md:text-sm text-green-600 font-medium">{stat.change}</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-1">{stat.value}</h3>
                <p className="text-xs md:text-sm text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <Card>
          <CardHeader className="p-4 md:p-6">
            <CardTitle className="text-lg md:text-xl">Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent className="p-4 md:p-6 pt-0 md:pt-0">
            {hasRevenueData ? (
              <div className="h-64 md:h-80 w-full -mx-4 md:mx-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueData} margin={{ top: 20, right: 10, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="month" 
                      axisLine={{ stroke: '#e5e7eb' }}
                      tickLine={false}
                      tick={{ fill: '#6b7280', fontSize: 11 }}
                      height={40}
                    />
                    <YAxis 
                      axisLine={{ stroke: '#e5e7eb' }}
                      tickLine={false}
                      tick={{ fill: '#6b7280', fontSize: 11 }}
                      width={50}
                      domain={[0, 'auto']}
                      tickFormatter={(value) => `৳${value}`}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        padding: '8px 12px',
                        fontSize: '12px'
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
              <div className="h-64 md:h-80 flex items-center justify-center text-muted-foreground text-sm md:text-base">
                No revenue data available yet
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-4 md:p-6">
            <CardTitle className="text-lg md:text-xl">Orders Overview</CardTitle>
          </CardHeader>
          <CardContent className="p-4 md:p-6 pt-0 md:pt-0">
            {hasOrdersData ? (
              <div className="h-64 md:h-80 w-full -mx-4 md:mx-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ordersData} margin={{ top: 20, right: 10, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="month" 
                      axisLine={{ stroke: '#e5e7eb' }}
                      tickLine={false}
                      tick={{ fill: '#6b7280', fontSize: 11 }}
                      height={40}
                    />
                    <YAxis 
                      axisLine={{ stroke: '#e5e7eb' }}
                      tickLine={false}
                      tick={{ fill: '#6b7280', fontSize: 11 }}
                      width={40}
                      allowDecimals={false}
                      domain={[0, 'auto']}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        padding: '8px 12px',
                        fontSize: '12px'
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
              <div className="h-64 md:h-80 flex items-center justify-center text-muted-foreground text-sm md:text-base">
                No orders data available yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader className="p-4 md:p-6">
          <CardTitle className="text-lg md:text-xl">Recent Orders</CardTitle>
        </CardHeader>
        <CardContent className="p-4 md:p-6 pt-0 md:pt-0">
          <div className="space-y-2 md:space-y-4">
            {stats?.recentOrders && stats.recentOrders.length > 0 ? stats.recentOrders.map(order => (
              <div key={order.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 md:p-4 border rounded-lg hover:bg-muted/30 transition-colors">
                <div className="min-w-0">
                  <p className="font-semibold text-sm md:text-base truncate">{order.shippingName || order.user?.name || `Order #${order.id.slice(-8).toUpperCase()}`}</p>
                  <p className="text-xs md:text-sm text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4">
                  <p className="font-semibold text-sm md:text-base text-primary">৳{order.totalAmount}</p>
                  <span className={`text-[10px] md:text-xs px-2 py-1 rounded-full font-bold border whitespace-nowrap ${
                    order.status === 'DELIVERED' ? 'bg-green-100 text-green-700 border-green-200' : 
                    order.status === 'CANCELLED' ? 'bg-red-100 text-red-700 border-red-200' : 
                    'bg-yellow-100 text-yellow-700 border-yellow-200'
                  }`}>
                    {order.status}
                  </span>
                </div>
              </div>
            )) : (
              <p className="text-center text-muted-foreground py-6 md:py-8 text-sm md:text-base">No recent orders</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
