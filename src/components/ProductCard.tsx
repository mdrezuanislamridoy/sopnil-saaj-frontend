import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { ShoppingCart, Heart, Star, Eye } from 'lucide-react';
import { Product, useProductStore } from '../store/productStore';
import { useWishlistStore } from '../store/wishlistStore';
import { useCartStore } from '../store/cartStore';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { toast } from 'sonner';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const cartAddToCart = useCartStore((s) => s.addToCart);
  const wishlist = useWishlistStore((s) => s.wishlist);
  const wishlistAddToWishlist = useWishlistStore((s) => s.addToWishlist);
  const wishlistRemoveFromWishlist = useWishlistStore((s) => s.removeFromWishlist);
  const categories = useProductStore((s) => s.categories);
  const categoryName = categories.find(c => c.id === product.categoryId)?.name || 'Uncategorized';

  const isInWishlist = wishlist.some(item => item.id === product.id);

  const firstVariant = product.variants?.[0];
  const price = firstVariant?.price ?? 0;
  const originalPrice = firstVariant?.comparePrice;
  const discount = originalPrice && Number(originalPrice) > Number(price)
    ? Math.round(((Number(originalPrice) - Number(price)) / Number(originalPrice)) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!firstVariant) {
      toast.error('Select a size first');
      return;
    }
    cartAddToCart(product, 1, firstVariant.id);
  };

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isInWishlist) {
      await wishlistRemoveFromWishlist(product.id);
    } else {
      await wishlistAddToWishlist(product);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="group"
    >
      <Link to={`/product/${product.id}`}>
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-border/50">
          {/* Image Container */}
          <div className="relative aspect-[3/4] overflow-hidden bg-muted/30">
            <ImageWithFallback
              src={product.images?.[0]?.url || ''}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />

            <div className="absolute top-3 left-3 flex flex-col gap-2">
              {discount > 0 && (
                <Badge className="bg-destructive text-white">
                  -{discount}%
                </Badge>
              )}
              {product.isFeatured && (
                <Badge className="bg-secondary text-secondary-foreground">
                  Featured
                </Badge>
              )}
            </div>

            {/* Quick Actions */}
            <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <button
                className="h-10 w-10 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white shadow-lg flex items-center justify-center transition-colors"
                onClick={handleToggleWishlist}
                type="button"
                title={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart className={`h-4 w-4 transition-all ${isInWishlist ? 'fill-destructive text-destructive' : 'text-foreground'}`} />
              </button>
              <Button
                size="icon"
                variant="secondary"
                className="rounded-full bg-white/90 backdrop-blur-sm hover:bg-white shadow-lg"
                asChild
              >
                <Link to={`/product/${product.id}`}>
                  <Eye className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            {/* Add to Cart Button */}
            <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
              <Button
                className="w-full rounded-xl bg-primary/90 backdrop-blur-sm hover:bg-primary shadow-lg"
                onClick={handleAddToCart}
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                Add to Cart
              </Button>
            </div>
          </div>

          {/* Product Info */}
          <div className="p-4">
            <div className="flex items-center gap-1 mb-2">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-medium">{product.avgRating || 0}</span>
              <span className="text-sm text-muted-foreground">({product.reviewsCount || 0})</span>
            </div>

            <h3 className="font-semibold text-foreground mb-1 line-clamp-1 group-hover:text-primary transition-colors">
              {product.name}
            </h3>
            <p className="text-sm text-muted-foreground mb-3 line-clamp-1 capitalize">
              {categoryName}
            </p>

            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-primary">
                ৳{price}
              </span>
              {originalPrice && (
                <span className="text-sm text-muted-foreground line-through">
                  ৳{originalPrice}
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
