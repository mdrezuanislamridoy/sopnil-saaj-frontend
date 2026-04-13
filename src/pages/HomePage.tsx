import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, TrendingUp, Gift, Star } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import ProductCard from "../components/ProductCard";
import { useProductStore } from "../store/productStore";
import { testimonials } from "../data/mockData";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { useEffect, useMemo } from "react";

export default function HomePage() {
  const products = useProductStore(state => state.products);
  const categories = useProductStore(state => state.categories);
  const fetchProducts = useProductStore(state => state.fetchProducts);


  useEffect(() => {
    if (products.length === 0) {
      fetchProducts();
    }
  }, [fetchProducts, products.length]);

  const featuredProducts = useMemo(
    () => products.filter((p) => p.isFeatured).slice(0, 4),
    [products],
  );
  const newArrivals = useMemo(
    () =>
      [...products]
        .sort((a, b) => new Date(b.id).getTime() - new Date(a.id).getTime())
        .slice(0, 4),
    [products],
  );
  const trendingProducts = useMemo(() => products.slice(0, 3), [products]); // Fallback trending

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-secondary/30 via-accent/20 to-muted/40 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
          <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="order-2 md:order-1"
            >
              <div className="inline-flex items-center gap-2 bg-white/60 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">
                  Spring Collection 2026
                </span>
              </div>

              <h1 className="bangla-font text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-4">
                স্বপ্নিল সাজ
              </h1>
              <h2 className="english-font text-2xl md:text-4xl font-bold text-primary mb-6">
                Dreamy Fashion
              </h2>
              <p className="english-font text-lg text-muted-foreground mb-8 max-w-lg">
                Discover the latest trends in fashion. Elegant designs that
                bring your dreams to life.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link to="/products">
                  <Button size="lg" className="rounded-full px-8">
                    Shop Now
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link to="/products">
                  <Button
                    size="lg"
                    variant="outline"
                    className="rounded-full px-8"
                  >
                    New Arrivals
                  </Button>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="order-1 md:order-2 relative"
            >
              <div className="relative aspect-square rounded-3xl overflow-hidden shadow-2xl">
                <ImageWithFallback
                  src="/hero-image.jpg"
                  alt="Fashion Hero"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Floating Elements */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -top-4 -right-4 bg-white rounded-2xl shadow-lg p-4"
              >
                <div className="flex items-center gap-2">
                  <Gift className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Up to</p>
                    <p className="font-bold text-primary">50% OFF</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-accent/20 rounded-full blur-3xl" />
      </section>

      {/* New Arrivals Section */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 bg-secondary/50 px-4 py-2 rounded-full mb-4">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">নতুন সংগ্রহ</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
              New Arrivals
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Fresh styles just in. Discover the latest additions to our
              collection.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="text-center mt-10">
            <Link to="/products">
              <Button variant="outline" size="lg" className="rounded-full">
                View All New Arrivals
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Category Showcase */}
      <section className="py-16 md:py-20 bg-gradient-to-b from-muted/30 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
              Shop by Category
            </h2>
            <p className="bangla-font text-muted-foreground">
              আপনার পছন্দের ক্যাটাগরি বেছে নিন
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categories.slice(0, 6).map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Link to={`/products?categoryId=${category.id}`}>
                  <Card className="group overflow-hidden hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/50">
                    <CardContent className="p-8">
                      <div className="mb-4 group-hover:scale-110 transition-transform">
                        {category.iconUrl ? (
                          <img
                            src={category.iconUrl}
                            alt={category.name}
                            className="w-16 h-16 object-contain mx-auto"
                          />
                        ) : (
                          <div className="text-6xl">
                            {index === 0 ? "👗" : index === 1 ? "👔" : "👠"}
                          </div>
                        )}
                      </div>
                      <h3 className="text-2xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                        {category.name}
                      </h3>
                      <Button
                        variant="ghost"
                        className="group-hover:translate-x-2 transition-transform"
                      >
                        Explore
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 bg-accent/50 px-4 py-2 rounded-full mb-4">
              <Star className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">বিশেষ সংগ্রহ</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
              Featured Products
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Handpicked favorites that our customers love
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Trending Section */}
      <section className="py-16 md:py-20 bg-gradient-to-b from-transparent to-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-4">
              <TrendingUp className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">জনপ্রিয়</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
              Trending Now
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              What everyone is talking about
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {trendingProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Discount Banner */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative bg-gradient-to-r from-primary/90 to-secondary/90 rounded-3xl overflow-hidden"
          >
            <div className="grid md:grid-cols-2 items-center">
              <div className="p-8 md:p-12 text-white">
                <h3 className="bangla-font text-3xl md:text-4xl font-bold mb-4">
                  বিশেষ ছাড়
                </h3>
                <h4 className="english-font text-2xl md:text-3xl font-bold mb-4">
                  Special Discount
                </h4>
                <p className="text-lg mb-6 text-white/90">
                  Get up to 50% off on selected items. Limited time offer!
                </p>
                <Link to="/products">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="rounded-full"
                  >
                    Shop Sale
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
              <div className="relative h-64 md:h-96">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1766524871302-88590e1fa1bf?w=1080"
                  alt="Special Discount"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
              Customer Reviews
            </h2>
            <p className="bangla-font text-muted-foreground">
              আমাদের গ্রাহকরা কি বলছেন
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <ImageWithFallback
                        src={testimonial.image}
                        alt={testimonial.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div>
                        <h4 className="bangla-font font-semibold">
                          {testimonial.name}
                        </h4>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: testimonial.rating }).map(
                            (_, i) => (
                              <Star
                                key={i}
                                className="h-4 w-4 fill-yellow-400 text-yellow-400"
                              />
                            ),
                          )}
                        </div>
                      </div>
                    </div>
                    <p className="bangla-font text-muted-foreground mb-2">
                      "{testimonial.comment}"
                    </p>
                    <p className="english-font text-sm text-muted-foreground italic">
                      "{testimonial.commentEnglish}"
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
