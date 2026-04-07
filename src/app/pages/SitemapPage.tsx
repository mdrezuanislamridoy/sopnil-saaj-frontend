import { Link } from 'react-router';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';

export default function SitemapPage() {
  const links = {
    'Shop': ['/products', '/products/women', '/products/men', '/products/accessories'],
    'Account': ['/login', '/register', '/profile', '/orders', '/wishlist'],
    'Info': ['/about', '/contact', '/faq', '/privacy', '/terms'],
  };

  return (
    <div className="min-h-screen bg-background py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-8 text-center">Sitemap</h1>
        <div className="grid md:grid-cols-3 gap-6">
          {Object.entries(links).map(([category, items]) => (
            <Card key={category}>
              <CardHeader>
                <CardTitle>{category}</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {items.map(link => (
                    <li key={link}>
                      <Link to={link} className="text-primary hover:underline">{link}</Link>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
