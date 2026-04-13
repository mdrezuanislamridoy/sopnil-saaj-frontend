import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { Package, CheckCircle, XCircle, Clock, Truck } from 'lucide-react';
import { useOrderStore, Order } from '../store/orderStore';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

export default function OrdersPage() {
  const navigate = useNavigate();
  const orders = useOrderStore(state => state.orders);
  const isLoading = useOrderStore(state => state.isLoading);
  const { fetchMyOrders } = useOrderStore(state => state.actions);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);


  useEffect(() => {
    if (isAuthenticated) {
      fetchMyOrders();
    } else {
      navigate('/login');
    }
  }, [isAuthenticated, fetchMyOrders, navigate]);

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'DELIVERED':
        return 'bg-green-500';
      case 'CANCELLED':
        return 'bg-red-500';
      case 'SHIPPED':
        return 'bg-blue-500';
      case 'PROCESSING':
        return 'bg-indigo-500';
      default:
        return 'bg-yellow-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toUpperCase()) {
      case 'DELIVERED':
        return <CheckCircle className="h-5 w-5" />;
      case 'CANCELLED':
        return <XCircle className="h-5 w-5" />;
      case 'SHIPPED':
        return <Truck className="h-5 w-5" />;
      default:
        return <Clock className="h-5 w-5" />;
    }
  };

  const filterOrders = (filter: string) => {
    if (filter === 'all') return orders;
    if (filter === 'in-progress') {
      return orders.filter(o => ['PENDING', 'PROCESSING', 'SHIPPED'].includes(o.status.toUpperCase()));
    }
    return orders.filter(o => o.status.toLowerCase() === filter.toLowerCase());
  };

  const OrderCard = ({ order }: { order: Order }) => {
    return (
      <Card className="overflow-hidden hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-lg">Order #{order.id.slice(-8).toUpperCase()}</h3>
                <Badge className={`${getStatusColor(order.status)} border-none text-white`}>
                  <span className="flex items-center gap-1">
                    {getStatusIcon(order.status)}
                    {order.status}
                  </span>
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
            <div className="text-left md:text-right">
              <p className="text-sm text-muted-foreground">Total Amount</p>
              <p className="text-xl font-bold text-primary">৳{order.totalAmount}</p>
            </div>
          </div>

          {/* Order Items */}
          <div className="space-y-4">
            {order.items.map((item: any, idx: number) => (
              <div key={idx} className="flex gap-4 items-center">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-muted/30 flex-shrink-0">
                  <ImageWithFallback
                    src={item.product?.images?.[0]?.url || ''}
                    alt={item.product?.name || 'Product'}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{item.product?.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Qty: {item.quantity} × ৳{item.priceAtPurchase || item.selectedVariant?.price || 0}
                  </p>
                  {item.variant?.size && (
                    <Badge variant="secondary" className="mt-1 text-[10px] h-5 px-1.5 font-normal">
                      Size: {item.variant.size}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 pt-6 border-t flex justify-end">
             <Button variant="outline" size="sm" onClick={() => navigate(`/orders/${order.id}`)}>
               View Details
             </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Package className="h-24 w-24 text-muted-foreground mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-foreground mb-3">No orders yet</h2>
          <p className="text-muted-foreground mb-6">
            Start shopping to place your first order
          </p>
          <Button size="lg" onClick={() => navigate('/products')}>
            Browse Products
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="bangla-font text-3xl md:text-5xl font-bold text-foreground">
              আমাদের অর্ডার
            </h1>
          </motion.div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <Tabs defaultValue="all">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="in-progress">In Progress</TabsTrigger>
            <TabsTrigger value="delivered">Delivered</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
          </TabsList>

          {['all', 'in-progress', 'delivered', 'cancelled'].map(filter => (
            <TabsContent key={filter} value={filter} className="space-y-6">
              {filterOrders(filter).map(order => (
                <OrderCard key={order.id} order={order} />
              ))}
              {filterOrders(filter).length === 0 && (
                <div className="text-center py-12">
                  <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No orders in this category</p>
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
