import { useEffect } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { toast } from 'sonner';

export default function CartPage() {
  const cart = useCartStore(state => state.cart);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const { updateCartQuantity, removeFromCart, fetchCart } = useCartStore(state => state.actions);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated, fetchCart]);

  const subtotal = cart.reduce((sum, item) => {
    const price = item.variant?.price || item.product?.variants?.[0]?.price || 0;
    return sum + (Number(price) * (item.quantity || 0));
  }, 0);
  
  const shipping = subtotal > 500 ? 0 : 60;
  const total = subtotal + shipping;

  const handleQuantityChange = (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateCartQuantity(itemId, newQuantity);
  };

  const handleRemoveItem = async (itemId: string) => {
    if (!itemId) return;
    await removeFromCart(itemId);
    toast.success('Item removed from cart');
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md"
        >
          <div className="bg-primary/10 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="h-12 w-12 text-primary" />
          </div>
          <h2 className="bangla-font text-2xl md:text-3xl font-bold text-foreground mb-3">
            আপনার কার্টটি খালি
          </h2>
          <p className="text-muted-foreground mb-8">
            আপনার কার্টে কোনো প্রোডাক্ট খুঁজে পাওয়া যায়নি। সম্ভবত আপনার আগের ডাটা ক্লিন করা হয়েছে অথবা এখনো কোনো কিছু যোগ করেননি।
          </p>
          <Link to="/products">
            <Button size="lg" className="rounded-full px-8 shadow-lg hover:shadow-primary/20 transition-all">
              এখনই শপিং শুরু করুন
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="bangla-font text-3xl md:text-5xl font-bold text-foreground mb-2">
              আপনার কার্ট
            </h1>
            <p className="text-muted-foreground">
              {cart.length} {cart.length === 1 ? 'item' : 'items'} in your cart
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map(item => {
              if (!item.product) return null; // Safety against legacy data

              const itemPrice = item.variant?.price || item.product?.variants?.[0]?.price || 0;
              
              return (
                <Card key={item.id}>
                  <CardContent className="p-4 md:p-6">
                    <div className="flex gap-4">
                      <div className="w-24 h-24 md:w-32 md:h-32 rounded-xl overflow-hidden bg-muted/30 flex-shrink-0">
                        <ImageWithFallback
                          src={item.product?.images?.[0]?.url || ''}
                          alt={item.product?.name || 'Product'}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1 min-w-0 pr-4">
                            <h3 className="font-semibold text-foreground truncate">
                              {item.product?.name || 'Unknown Product'}
                            </h3>
                            {item.variant && (
                              <p className="text-sm text-muted-foreground">
                                Size: {item.variant.size}
                              </p>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleRemoveItem(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="font-semibold w-8 text-center">{item.quantity}</span>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>

                          <div className="text-right">
                            <p className="text-lg font-bold text-primary">
                              ৳{Number(itemPrice) * item.quantity}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              ৳{itemPrice} each
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-4">Order Summary</h3>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>৳{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping</span>
                    <span>{shipping === 0 ? 'Free' : `৳${shipping}`}</span>
                  </div>
                  {subtotal > 0 && subtotal < 500 && (
                    <p className="text-sm text-muted-foreground">
                      Add ৳{500 - subtotal} more for free shipping
                    </p>
                  )}
                  <div className="border-t pt-3">
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span className="text-primary">৳{total}</span>
                    </div>
                  </div>
                </div>

                <Link to="/checkout">
                  <Button size="lg" className="w-full mb-3" disabled={cart.length === 0}>
                    Proceed to Checkout
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>

                <Link to="/products">
                  <Button variant="outline" className="w-full">
                    Continue Shopping
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
