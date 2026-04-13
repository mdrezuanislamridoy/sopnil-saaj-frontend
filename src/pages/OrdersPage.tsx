import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "framer-motion";
import {
  Package,
  CheckCircle,
  XCircle,
  Clock,
  Truck,
  AlertCircle,
  Zap,
  RotateCcw,
} from "lucide-react";
import { useOrderStore, Order } from "../store/orderStore";
import { useAuthStore } from "../store/authStore";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";

type OrderStatus =
  | "ALL"
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export default function OrdersPage() {
  const navigate = useNavigate();
  const orders = useOrderStore((state) => state.orders);
  const isLoading = useOrderStore((state) => state.isLoading);
  const fetchMyOrders = useOrderStore((state) => state.fetchMyOrders);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>("ALL");

  useEffect(() => {
    if (isAuthenticated) {
      fetchMyOrders();
    } else {
      navigate("/login");
    }
  }, [isAuthenticated, fetchMyOrders, navigate]);

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case "DELIVERED":
        return "bg-green-500";
      case "CANCELLED":
        return "bg-red-500";
      case "SHIPPED":
        return "bg-blue-500";
      case "PROCESSING":
        return "bg-indigo-500";
      case "CONFIRMED":
        return "bg-purple-500";
      case "REFUNDED":
        return "bg-orange-500";
      default:
        return "bg-yellow-500";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toUpperCase()) {
      case "DELIVERED":
        return <CheckCircle className="h-5 w-5" />;
      case "CANCELLED":
        return <XCircle className="h-5 w-5" />;
      case "SHIPPED":
        return <Truck className="h-5 w-5" />;
      case "PROCESSING":
        return <Zap className="h-5 w-5" />;
      case "CONFIRMED":
        return <AlertCircle className="h-5 w-5" />;
      case "REFUNDED":
        return <RotateCcw className="h-5 w-5" />;
      default:
        return <Clock className="h-5 w-5" />;
    }
  };

  const getStatusSection = (status: string) => {
    switch (status.toUpperCase()) {
      case "PENDING":
        return {
          icon: Clock,
          color: "text-yellow-500",
          label: "Pending",
          bgColor: "bg-yellow-500/10",
        };
      case "CONFIRMED":
        return {
          icon: AlertCircle,
          color: "text-purple-500",
          label: "Confirmed",
          bgColor: "bg-purple-500/10",
        };
      case "PROCESSING":
        return {
          icon: Zap,
          color: "text-indigo-500",
          label: "Processing",
          bgColor: "bg-indigo-500/10",
        };
      case "SHIPPED":
        return {
          icon: Truck,
          color: "text-blue-500",
          label: "Shipped",
          bgColor: "bg-blue-500/10",
        };
      case "DELIVERED":
        return {
          icon: CheckCircle,
          color: "text-green-500",
          label: "Delivered",
          bgColor: "bg-green-500/10",
        };
      case "CANCELLED":
        return {
          icon: XCircle,
          color: "text-red-500",
          label: "Cancelled",
          bgColor: "bg-red-500/10",
        };
      case "REFUNDED":
        return {
          icon: RotateCcw,
          color: "text-orange-500",
          label: "Refunded",
          bgColor: "bg-orange-500/10",
        };
      default:
        return {
          icon: Package,
          color: "text-gray-500",
          label: "Other Orders",
          bgColor: "bg-gray-500/10",
        };
    }
  };

  const statusOptions: { value: OrderStatus; label: string }[] = [
    { value: "ALL", label: "All Orders" },
    { value: "PENDING", label: "Pending" },
    { value: "CONFIRMED", label: "Confirmed" },
    { value: "PROCESSING", label: "Processing" },
    { value: "SHIPPED", label: "Shipped" },
    { value: "DELIVERED", label: "Delivered" },
    { value: "CANCELLED", label: "Cancelled" },
    { value: "REFUNDED", label: "Refunded" },
  ];

  const getFilteredOrders = () => {
    if (selectedStatus === "ALL") return orders;
    return orders.filter((o) => o.status === selectedStatus);
  };

  const filteredOrders = getFilteredOrders();

  const getStatusCount = (status: OrderStatus) => {
    if (status === "ALL") return orders.length;
    return orders.filter((o) => o.status === status).length;
  };

  const OrderCard = ({ order }: { order: Order }) => {
    return (
      <Card className="overflow-hidden hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-lg">Order #{order.id}</h3>
                <Badge
                  className={`${getStatusColor(order.status)} border-none text-white`}
                >
                  <span className="flex items-center gap-1">
                    {getStatusIcon(order.status)}
                    {order.status}
                  </span>
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Placed on{" "}
                {new Date(order.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
            <div className="text-left md:text-right">
              <p className="text-sm text-muted-foreground">Total Amount</p>
              <p className="text-xl font-bold text-primary">
                ৳{order.totalAmount}
              </p>
            </div>
          </div>

          {/* Order Items */}
          <div className="space-y-4">
            {order.items.map((item: any, idx: number) => (
              <div key={idx} className="flex gap-4 items-center">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-muted/30 flex-shrink-0">
                  <ImageWithFallback
                    src={item.product?.images?.[0]?.url || ""}
                    alt={item.product?.name || "Product"}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{item.product?.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Qty: {item.quantity} × ৳
                    {item.priceAtPurchase || item.selectedVariant?.price || 0}
                  </p>
                  {item.variant?.size && (
                    <Badge
                      variant="secondary"
                      className="mt-1 text-[10px] h-5 px-1.5 font-normal"
                    >
                      Size: {item.variant.size}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t flex justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/orders/${order.id}`)}
            >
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
          <h2 className="text-2xl font-bold text-foreground mb-3">
            No orders yet
          </h2>
          <p className="text-muted-foreground mb-6">
            Start shopping to place your first order
          </p>
          <Button size="lg" onClick={() => navigate("/products")}>
            Browse Products
          </Button>
        </div>
      </div>
    );
  }

  if (filteredOrders.length === 0 && selectedStatus !== "ALL") {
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
                আমার অর্ডার
              </h1>
              <p className="text-muted-foreground mt-2">
                Total Orders: {orders.length}
              </p>
            </motion.div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          {/* Status Filter Navbar */}
          <div className="mb-8 overflow-x-auto pb-4">
            <div className="flex gap-2">
              {statusOptions.map((option) => {
                const count = getStatusCount(option.value);
                const isActive = selectedStatus === option.value;
                const section =
                  option.value !== "ALL"
                    ? getStatusSection(option.value)
                    : null;
                const Icon = section?.icon;

                return (
                  <Button
                    key={option.value}
                    onClick={() => setSelectedStatus(option.value)}
                    variant={isActive ? "default" : "outline"}
                    className={`whitespace-nowrap transition-all ${
                      isActive && section
                        ? `${section.bgColor} border-current`
                        : ""
                    }`}
                  >
                    {Icon && <Icon className="h-4 w-4 mr-2" />}
                    {option.label}
                    {count > 0 && (
                      <Badge
                        variant={isActive ? "secondary" : "default"}
                        className="ml-2 text-xs"
                      >
                        {count}
                      </Badge>
                    )}
                  </Button>
                );
              })}
            </div>
          </div>

          <div className="text-center py-12">
            <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">
              No {selectedStatus.toLowerCase()} orders
            </h2>
            <p className="text-muted-foreground mb-6">
              You don't have any orders with this status yet
            </p>
            <Button variant="outline" onClick={() => setSelectedStatus("ALL")}>
              View All Orders
            </Button>
          </div>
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
              আমার অর্ডার
            </h1>
            <p className="text-muted-foreground mt-2">
              Total Orders: {orders.length}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Status Filter Navbar */}
        <div className="mb-8 overflow-x-auto pb-4 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 sticky top-20 z-40 bg-background/95 backdrop-blur-sm">
          <div className="flex gap-2">
            {statusOptions.map((option) => {
              const count = getStatusCount(option.value);
              const isActive = selectedStatus === option.value;
              const section =
                option.value !== "ALL" ? getStatusSection(option.value) : null;
              const Icon = section?.icon;

              return (
                <Button
                  key={option.value}
                  onClick={() => setSelectedStatus(option.value)}
                  variant={isActive ? "default" : "outline"}
                  className={`whitespace-nowrap transition-all ${
                    isActive && section
                      ? `${section.bgColor} border-current`
                      : ""
                  }`}
                >
                  {Icon && <Icon className="h-4 w-4 mr-2" />}
                  {option.label}
                  {count > 0 && (
                    <Badge
                      variant={isActive ? "secondary" : "default"}
                      className="ml-2 text-xs"
                    >
                      {count}
                    </Badge>
                  )}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Orders Display */}
        <div className="space-y-6">
          {filteredOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      </div>
    </div>
  );
}
