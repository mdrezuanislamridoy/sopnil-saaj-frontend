import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowLeft, Package, MapPin, Phone, User, Calendar, CreditCard, Truck, CheckCircle, Clock } from 'lucide-react';
import { useOrderStore } from '../store/orderStore';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const currentOrder = useOrderStore(state => state.currentOrder);
  const fetchOrderById = useOrderStore(state => state.fetchOrderById);
  const cancelOrder = useOrderStore(state => state.cancelOrder);
  const isLoading = useOrderStore(state => state.isLoading);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (id) {
      fetchOrderById(id);
    }
  }, [id, isAuthenticated, fetchOrderById, navigate]);

  const handleCancelOrder = async () => {
    if (!id) return;
    setIsCancelling(true);
    const success = await cancelOrder(id);
    setIsCancelling(false);
    if (success) {
      await fetchOrderById(id);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toUpperCase()) {
      case 'DELIVERED':
        return <CheckCircle className="h-5 w-5" />;
      case 'SHIPPED':
        return <Truck className="h-5 w-5" />;
      case 'PROCESSING':
        return <Package className="h-5 w-5" />;
      default:
        return <Clock className="h-5 w-5" />;
    }
  };

  const orderStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
  const currentStatusIndex = orderStatuses.indexOf(currentOrder?.status || 'PENDING');

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!currentOrder) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Package className="h-24 w-24 text-muted-foreground mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-foreground mb-3">Order not found</h2>
          <p className="text-muted-foreground mb-6">
            The order you're looking for doesn't exist or you don't have access to it.
          </p>
          <Button onClick={() => navigate('/orders')}>
            Back to Orders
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
          >
            <Button
              variant="ghost"
              onClick={() => navigate('/orders')}
              className="mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Orders
            </Button>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                  Order #{currentOrder.id}
                </h1>
                <p className="text-muted-foreground flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {new Date(currentOrder.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge className={`${
                  currentOrder.status === 'DELIVERED' ? 'bg-green-500' :
                  currentOrder.status === 'CANCELLED' ? 'bg-red-500' :
                  currentOrder.status === 'SHIPPED' ? 'bg-blue-500' :
                  currentOrder.status === 'PROCESSING' ? 'bg-indigo-500' :
                  'bg-yellow-500'
                } border-none text-white text-lg px-4 py-2 flex items-center gap-2`}>
                  {getStatusIcon(currentOrder.status)}
                  {currentOrder.status}
                </Badge>
                {currentOrder.status === 'PENDING' && (
                  <Button
                    variant="destructive"
                    onClick={handleCancelOrder}
                    disabled={isCancelling}
                  >
                    {isCancelling ? 'Cancelling...' : 'Cancel Order'}
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Order Items */}
          <div className="lg:col-span-2 space-y-6">
            {/* Status Timeline */}
            {currentOrder.status !== 'CANCELLED' && (
              <Card>
                <CardHeader>
                  <CardTitle>Order Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {orderStatuses.map((status, index) => (
                      <div key={status} className="flex items-center gap-4">
                        <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                          index <= currentStatusIndex ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
                        }`}>
                          {index <= currentStatusIndex ? (
                            <CheckCircle className="h-5 w-5" />
                          ) : (
                            <Clock className="h-5 w-5" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className={`font-medium ${
                            index <= currentStatusIndex ? 'text-foreground' : 'text-muted-foreground'
                          }`}>
                            {status}
                          </p>
                          {index === currentStatusIndex && (
                            <p className="text-sm text-primary">Current Status</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
            <Card>
              <CardHeader>
                <CardTitle>Order Items</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {currentOrder.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex gap-4 items-center p-4 border rounded-lg">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-muted/30 flex-shrink-0">
                      <ImageWithFallback
                        src={item.product?.images?.[0]?.url || ''}
                        alt={item.product?.name || 'Product'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg">{item.product?.name}</h3>
                      {item.variant?.size && (
                        <Badge variant="secondary" className="mt-1">
                          Size: {item.variant.size}
                        </Badge>
                      )}
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-sm text-muted-foreground">
                          Quantity: {item.quantity}
                        </p>
                        <p className="font-semibold text-primary">
                          ৳{item.unitPrice} × {item.quantity} = ৳{Number(item.unitPrice) * item.quantity}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Order Summary & Details */}
          <div className="lg:col-span-1 space-y-6">
            {/* Shipping Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Shipping Address
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-2">
                  <User className="h-4 w-4 text-muted-foreground mt-1" />
                  <div>
                    <p className="font-medium">{currentOrder.shippingName}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground mt-1" />
                  <div>
                    <p className="text-sm">{currentOrder.shippingPhone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-1" />
                  <div>
                    <p className="text-sm">{currentOrder.shippingAddress}</p>
                    <p className="text-sm text-muted-foreground">
                      {currentOrder.shippingCity}
                      {currentOrder.shippingZip && `, ${currentOrder.shippingZip}`}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Payment Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment Method</span>
                  <span className="font-medium">
                    {currentOrder.paymentMethod === 'CASH_ON_DELIVERY' ? 'Cash on Delivery' : 'Online Payment'}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t">
                  <span className="text-lg font-semibold">Total Amount</span>
                  <span className="text-2xl font-bold text-primary">৳{currentOrder.totalAmount}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
