import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Badge } from '../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { useOrderStore } from '../../store/orderStore';
import { toast } from 'sonner';

export default function AdminOrders() {
  const orders = useOrderStore(state => state.orders);
  const fetchAllOrders = useOrderStore(state => state.fetchAllOrders);
  const updateOrderStatus = useOrderStore(state => state.updateOrderStatus);
  const isLoading = useOrderStore(state => state.isLoading);

  useEffect(() => {
    fetchAllOrders();
  }, [fetchAllOrders]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    const success = await updateOrderStatus(orderId, newStatus as any);
    if (success) {
      toast.success('Order status updated!');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DELIVERED': return 'bg-green-500';
      case 'SHIPPED': return 'bg-blue-500';
      case 'CANCELLED': return 'bg-red-500';
      case 'CONFIRMED': return 'bg-cyan-500';
      case 'PROCESSING': return 'bg-purple-500';
      default: return 'bg-yellow-500';
    }
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <h1 className="text-2xl md:text-3xl font-bold">Orders Management</h1>

      <Card>
        <CardHeader className="p-4 md:p-6">
          <CardTitle className="text-lg md:text-xl">All Orders ({orders.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-4 md:p-6 pt-0 md:pt-0">
          {isLoading ? (
            <div className="py-12 md:py-20 text-center text-muted-foreground text-sm md:text-base">Loading orders...</div>
          ) : (
            <div className="overflow-x-auto -mx-4 md:mx-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs md:text-sm">Order ID</TableHead>
                    <TableHead className="text-xs md:text-sm hidden sm:table-cell">Customer</TableHead>
                    <TableHead className="text-xs md:text-sm">Total</TableHead>
                    <TableHead className="text-xs md:text-sm hidden md:table-cell">Date</TableHead>
                    <TableHead className="text-xs md:text-sm">Status</TableHead>
                    <TableHead className="text-xs md:text-sm">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.length > 0 ? orders.map(order => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium text-xs md:text-sm">#{order.id.slice(-8).toUpperCase()}</TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <div>
                          <p className="font-semibold text-xs md:text-sm">{order.shippingName || order.user?.name || 'Guest'}</p>
                          <p className="text-xs text-muted-foreground hidden md:block">{order.user?.email}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs md:text-sm">৳{order.totalAmount}</TableCell>
                      <TableCell className="hidden md:table-cell text-xs md:text-sm">{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge className={`${getStatusColor(order.status)} text-xs md:text-sm`}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={order.status}
                          onValueChange={(value) => handleStatusChange(order.id, value)}
                        >
                          <SelectTrigger className="w-24 md:w-32 text-xs md:text-sm h-8 md:h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PENDING">Pending</SelectItem>
                            <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                            <SelectItem value="PROCESSING">Processing</SelectItem>
                            <SelectItem value="SHIPPED">Shipped</SelectItem>
                            <SelectItem value="DELIVERED">Delivered</SelectItem>
                            <SelectItem value="CANCELLED">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 md:py-12 text-muted-foreground text-sm md:text-base">
                        No orders found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
