import { motion } from 'framer-motion';
import { Heart, Target, Award, Users } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';

export default function AboutPage() {
  const values = [
    { icon: Heart, title: 'Quality First', description: 'We never compromise on quality' },
    { icon: Target, title: 'Customer Focus', description: 'Your satisfaction is our priority' },
    { icon: Award, title: 'Excellence', description: 'Striving for excellence in everything' },
    { icon: Users, title: 'Community', description: 'Building a fashion community' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="bangla-font text-3xl md:text-5xl font-bold text-foreground mb-3">
              আমাদের সম্পর্কে
            </h1>
            <p className="text-xl text-muted-foreground">About স্বপ্নিল সাজ</p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="space-y-12">
          <section>
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Our Story</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                স্বপ্নিল সাজ (Swapnil Saj) - Dreamy Fashion was founded with a vision to bring elegant and trendy fashion to everyone. We believe that fashion is not just about clothes; it's about expressing your personality and feeling confident.
              </p>
              <p>
                Our carefully curated collection combines traditional elegance with modern trends, ensuring that you always find something that matches your style and occasion.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl md:text-3xl font-bold mb-6">Our Values</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {values.map((value, index) => (
                <Card key={index}>
                  <CardContent className="p-6">
                    <value.icon className="h-10 w-10 text-primary mb-4" />
                    <h3 className="font-semibold text-lg mb-2">{value.title}</h3>
                    <p className="text-muted-foreground">{value.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Our Mission</h2>
            <p className="text-muted-foreground leading-relaxed">
              To provide high-quality, fashionable clothing that empowers individuals to express their unique style while maintaining affordability and exceptional customer service.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
