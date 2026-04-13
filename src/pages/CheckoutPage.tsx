import { useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "framer-motion";
import { CreditCard, Wallet, CheckCircle, MapPin, Truck } from "lucide-react";
import { useCartStore } from "../store/cartStore";
import { useOrderStore } from "../store/orderStore";
import { useAuthStore } from "../store/authStore";
import { Button } from "../components/ui/button";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../components/ui/alert-dialog";
import { toast } from "sonner";
import {
  BANGLADESH_DIVISIONS,
  getShippingCharge,
  getShippingLabel,
} from "../data/bangladeshData";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const cart = useCartStore((state) => state.cart);
  const clearCart = useCartStore((state) => state.clearCart);
  const createOrder = useOrderStore((state) => state.createOrder);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);


  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    division: "",
    district: "",
  });
  const [paymentMethod, setPaymentMethod] = useState<
    "CASH_ON_DELIVERY" | "SSL_COMMERZ"
  >("CASH_ON_DELIVERY");
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // Cascading: districts filtered by selected division
  const selectedDivision = BANGLADESH_DIVISIONS.find(
    (d) => d.name === formData.division
  );
  const availableDistricts = selectedDivision?.districts ?? [];

  // Live shipping charge
  const shippingCharge = getShippingCharge(formData.district);
  const shippingLabel = getShippingLabel(shippingCharge);

  const subtotal = cart.reduce(
    (sum, item) =>
      sum +
      (item.variant?.price || item.product.variants?.[0]?.price || 0) *
        item.quantity,
    0
  );
  const total = subtotal + shippingCharge;

  const formatPrice = (price: number) => {
    return Number(price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (name === "division") {
      // Reset district when division changes
      setFormData((prev) => ({ ...prev, division: value, district: "" }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error("Please login to place order");
      navigate("/login");
      return;
    }

    if (cart.length === 0) {
      toast.error("Your cart is empty");
      navigate("/cart");
      return;
    }

    if (!formData.division || !formData.district) {
      toast.error("Please select your Division and District");
      return;
    }

    setShowConfirmDialog(true);
  };

  const handleConfirmOrder = async () => {
    const orderData = {
      cartItemIds: cart.map((item) => item.id),
      shippingName: formData.name,
      shippingPhone: formData.phone,
      shippingAddress: formData.address,
      shippingCity: formData.district,
      shippingZip: formData.division,
      shippingDivision: formData.division,
      shippingDistrict: formData.district,
      shippingCharge,
      paymentMethod,
    };

    const success = await createOrder(orderData);
    if (success) {
      clearCart();
      setShowConfirmDialog(false);
      navigate("/orders");
    }
  };

  if (cart.length === 0) {
    navigate("/cart");
    return null;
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
              চেকআউট
            </h1>
          </motion.div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Shipping Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Name */}
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="আপনার পুরো নাম"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="mt-1"
                  />
                </div>

                {/* Phone */}
                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="01XXXXXXXXX"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    className="mt-1"
                  />
                </div>

                {/* Division + District — cascading selects */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="division">Division (বিভাগ) *</Label>
                    <select
                      id="division"
                      name="division"
                      value={formData.division}
                      onChange={handleInputChange}
                      required
                      className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 transition-colors"
                    >
                      <option value="">— বিভাগ বেছে নিন —</option>
                      {BANGLADESH_DIVISIONS.map((div) => (
                        <option key={div.name} value={div.name}>
                          {div.name} ({div.bn})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="district">District (জেলা) *</Label>
                    <select
                      id="district"
                      name="district"
                      value={formData.district}
                      onChange={handleInputChange}
                      required
                      disabled={!formData.division}
                      className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="">— জেলা বেছে নিন —</option>
                      {availableDistricts.map((d) => (
                        <option key={d.name} value={d.name}>
                          {d.name} ({d.bn})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Live shipping charge badge */}
                {formData.district && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 p-3 rounded-lg bg-primary/5 border border-primary/20"
                  >
                    <Truck className="h-4 w-4 text-primary shrink-0" />
                    <span className="text-sm font-medium text-primary">
                      ডেলিভারি চার্জ: {shippingLabel}
                    </span>
                  </motion.div>
                )}

                {/* Detailed Address */}
                <div>
                  <Label htmlFor="address">
                    Detailed Address (বিস্তারিত ঠিকানা) *
                  </Label>
                  <textarea
                    id="address"
                    name="address"
                    rows={3}
                    placeholder="বাড়ি নং, রাস্তা, এলাকা, থানা / House no, road, area, thana..."
                    value={formData.address}
                    onChange={handleInputChange}
                    required
                    className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 transition-colors resize-none"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={paymentMethod}
                  onValueChange={(v) => setPaymentMethod(v as any)}
                  className="space-y-3"
                >
                  <div className="flex items-center space-x-3 p-4 border rounded-xl hover:bg-muted/50 transition-colors">
                    <RadioGroupItem
                      value="CASH_ON_DELIVERY"
                      id="CASH_ON_DELIVERY"
                    />
                    <Label
                      htmlFor="CASH_ON_DELIVERY"
                      className="flex-1 cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <Wallet className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-semibold">Cash on Delivery</p>
                          <p className="text-sm text-muted-foreground">
                            Pay when you receive
                          </p>
                        </div>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-xl opacity-50 cursor-not-allowed bg-muted/30">
                    <RadioGroupItem value="SSL_COMMERZ" id="SSL_COMMERZ" disabled />
                    <Label
                      htmlFor="SSL_COMMERZ"
                      className="flex-1 cursor-not-allowed"
                    >
                      <div className="flex items-center gap-3">
                        <CreditCard className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-semibold text-muted-foreground">
                            Online Payment
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Coming soon — currently unavailable
                          </p>
                        </div>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div key={item.id} className="flex gap-3 items-start">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted/30 flex-shrink-0">
                        <ImageWithFallback
                          src={item.product?.images?.[0]?.url || ''}
                          alt={item.product?.name || 'Product'}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.product.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.quantity} × ৳{formatPrice(item.variant?.price || item.product.variants?.[0]?.price || 0)}
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-right">
                        ৳{formatPrice((item.variant?.price || item.product.variants?.[0]?.price || 0) * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-muted-foreground text-sm">
                    <span>Subtotal</span>
                    <span>৳{formatPrice(subtotal)}</span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Truck className="h-3.5 w-3.5" />
                      Delivery
                    </span>
                    {formData.district ? (
                      <span className="font-medium text-primary">
                        ৳{formatPrice(shippingCharge)}
                      </span>
                    ) : (
                      <span className="text-muted-foreground italic text-xs">
                        জেলা বেছে নিন
                      </span>
                    )}
                  </div>

                  {!formData.district && (
                    <div className="text-xs text-muted-foreground bg-muted/50 rounded-lg p-3 space-y-1">
                      <p>🏙️ ঢাকা সিটি — ৳৮০</p>
                      <p>🏘️ ঢাকার আশেপাশে — ৳১০০</p>
                      <p>🗺️ সারাদেশে — ৳১৫০</p>
                    </div>
                  )}

                  <div className="flex justify-between font-bold text-lg pt-2 border-t">
                    <span>Total</span>
                    <span className="text-primary">
                      ৳{formatPrice(formData.district ? total : subtotal)}
                      {!formData.district && (
                        <span className="text-xs font-normal text-muted-foreground ml-1">
                          + delivery
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                <Button type="submit" size="lg" className="w-full">
                  Place Order
                </Button>
              </CardContent>
            </Card>
          </div>
        </form>

        {/* Confirmation Dialog */}
        <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <CheckCircle className="h-6 w-6 text-primary" />
              </div>
              <AlertDialogTitle className="text-center">
                Confirm Your Order
              </AlertDialogTitle>
              <AlertDialogDescription className="text-center">
                Are you sure you want to place this order?
                <div className="mt-4 space-y-2 text-left bg-muted/50 p-4 rounded-lg">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Deliver to:</span>
                    <span className="font-semibold text-foreground text-right">
                      {formData.district}, {formData.division}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Items:</span>
                    <span className="font-semibold text-foreground">
                      {cart.length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Delivery:</span>
                    <span className="font-semibold text-foreground">
                      ৳{formatPrice(shippingCharge)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Payment:</span>
                    <span className="font-semibold text-foreground">
                      {paymentMethod === "CASH_ON_DELIVERY"
                        ? "Cash on Delivery"
                        : "Online Payment"}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold border-t pt-2 mt-2">
                    <span>Total Amount:</span>
                    <span className="text-primary">৳{formatPrice(total)}</span>
                  </div>
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmOrder}>
                Confirm Order
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
