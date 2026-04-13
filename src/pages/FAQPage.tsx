import { motion } from 'framer-motion';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion';

export default function FAQPage() {
  const faqs = [
    { q: 'How do I place an order?', a: 'Browse products, add to cart, and proceed to checkout. Fill in shipping details and choose payment method.' },
    { q: 'What payment methods do you accept?', a: 'We accept Cash on Delivery (COD) and online payments through SSLCommerz.' },
    { q: 'How long does delivery take?', a: 'Inside Dhaka: 1-2 days. Outside Dhaka: 3-5 days.' },
    { q: 'Is there free shipping?', a: 'Yes! Free shipping on orders over ৳500.' },
    { q: 'What is your return policy?', a: '7 days return policy. Products must be unused with original tags.' },
    { q: 'How can I track my order?', a: 'Go to My Orders page to view order status and tracking information.' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <h1 className="text-3xl md:text-5xl font-bold text-foreground">Frequently Asked Questions</h1>
          </motion.div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`item-${i}`} className="bg-card border rounded-xl px-6">
              <AccordionTrigger className="text-left hover:no-underline">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}
