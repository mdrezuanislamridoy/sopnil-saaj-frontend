# স্বপ্নিল সাজ (Swapnil Saj) - Dreamy Fashion eCommerce Platform

A complete, modern, production-ready eCommerce web application for a fashion brand with soft feminine aesthetics.

## 🎨 Design System

### Color Palette
- **Primary**: Lavender (`#9b7fc7`)
- **Secondary**: Light Pink (`#f4d9ff`)
- **Accent**: Soft Pink (`#fce4ec`)
- **Background**: Off White (`#fdfbff`)
- Soft shadows, glassmorphism effects
- Rounded corners (16px radius)

### Typography
- **Bangla**: Noto Serif Bengali (headings)
- **English**: Inter (body text)
- Clean, readable, accessible

## 📁 Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── Navbar.tsx               # Main navigation with cart/wishlist
│   │   ├── Footer.tsx               # Footer with newsletter
│   │   ├── ProductCard.tsx          # Reusable product card
│   │   └── ui/                      # Shadcn UI components
│   ├── pages/
│   │   ├── Root.tsx                 # Main layout wrapper
│   │   ├── HomePage.tsx             # Hero, categories, featured products
│   │   ├── ProductsPage.tsx         # Shop with filters & search
│   │   ├── ProductDetailPage.tsx    # Product details with gallery
│   │   ├── CartPage.tsx             # Shopping cart
│   │   ├── CheckoutPage.tsx         # Checkout with address & payment
│   │   ├── WishlistPage.tsx         # Saved items
│   │   ├── ProfilePage.tsx          # User profile management
│   │   ├── OrdersPage.tsx           # Order history with tracking
│   │   ├── auth/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   └── ForgotPasswordPage.tsx
│   │   ├── admin/
│   │   │   ├── AdminRoot.tsx        # Admin panel layout
│   │   │   ├── AdminDashboard.tsx   # Analytics & charts
│   │   │   ├── AdminUsers.tsx       # User management
│   │   │   ├── AdminOrders.tsx      # Order management
│   │   │   ├── AdminProducts.tsx    # Product management
│   │   │   └── AdminSettings.tsx    # Settings
│   │   └── [static pages]           # About, Contact, FAQ, etc.
│   ├── store/
│   │   └── useStore.ts              # Zustand state management
│   ├── data/
│   │   └── mockData.ts              # Mock products & data
│   ├── routes.tsx                   # React Router configuration
│   └── App.tsx                      # App entry point
└── styles/
    ├── fonts.css                    # Font imports
    ├── theme.css                    # Design tokens
    └── tailwind.css                 # Tailwind base
```

## 🚀 Features

### Customer Features
1. **Homepage**
   - Hero banner with promotional content
   - New arrivals section
   - Category showcase (Women, Men, Accessories)
   - Featured products carousel
   - Trending/Best selling products
   - Discount banners
   - Customer testimonials
   - Newsletter subscription

2. **Product Browsing**
   - Advanced filters (category, price, size, color, rating)
   - Search functionality
   - Sorting options
   - Responsive grid layout
   - Quick add to cart & wishlist

3. **Product Details**
   - Image gallery with zoom
   - Size & color selection
   - Quantity selector
   - Add to cart / Buy now
   - Product tabs (details, reviews, shipping)
   - Similar products
   - Stock status

4. **Shopping Cart**
   - Update quantities
   - Remove items
   - Order summary
   - Free shipping indicator

5. **Checkout**
   - Shipping address form
   - Payment methods (COD, SSLCommerz)
   - Order confirmation

6. **User Account**
   - Profile management
   - Order history with tracking
   - Wishlist
   - Address management

### Admin Features
1. **Dashboard**
   - Key metrics (users, orders, revenue, products)
   - Revenue & order charts (Recharts)
   - Recent orders overview

2. **User Management**
   - User list with search
   - View details, block/unblock users

3. **Order Management**
   - Order list with filters
   - Update order status
   - View order details

4. **Product Management**
   - Product list
   - Add/Edit/Delete products
   - Stock management

5. **Settings**
   - General settings
   - Shipping configuration

## 🛠️ Tech Stack

- **React 18.3** - UI library
- **React Router 7** - Navigation (Data Router mode)
- **Zustand** - State management (with persistence)
- **Tailwind CSS v4** - Styling
- **Motion (Framer Motion)** - Animations
- **Shadcn UI** - Component library
- **Recharts** - Data visualization (admin charts)
- **Lucide React** - Icons
- **Sonner** - Toast notifications

## 🎯 State Management (Zustand)

The app uses Zustand with localStorage persistence for:
- Shopping cart
- Wishlist
- User authentication
- Order history

### Store Structure
```typescript
{
  cart: CartItem[]
  wishlist: Product[]
  user: User | null
  orders: Order[]
  isAuthenticated: boolean
  // Actions: addToCart, removeFromCart, updateCartQuantity, etc.
}
```

## 🌐 Routing

Uses React Router's Data Router pattern for efficient navigation:
- Customer pages: `/`, `/products`, `/product/:id`, `/cart`, `/checkout`, etc.
- Admin pages: `/admin`, `/admin/users`, `/admin/orders`, etc.
- Auth pages: `/login`, `/register`, `/forgot-password`

## 📱 Responsive Design

- **Mobile-first** approach
- Breakpoints:
  - Mobile: < 640px
  - Tablet: 640px - 1024px
  - Desktop: > 1024px
- Collapsible mobile navigation
- Responsive grids (1-2-3-4 columns)

## 🎨 UI/UX Features

- Smooth page transitions (Motion)
- Loading states & skeletons
- Form validation
- Toast notifications
- Glassmorphism effects
- Soft shadows
- Hover states & interactions
- Accessibility features (ARIA labels, keyboard navigation)

## 🔐 Authentication

Mock authentication system (ready for backend integration):
- Login/Register forms
- Password recovery
- Social login placeholders (Google, Facebook)
- Protected routes

## 💳 Payment Integration

Supports:
- **Cash on Delivery (COD)**
- **SSLCommerz** (mock integration, ready for API)

## 📦 Order Tracking

Multi-step tracking visualization:
1. Order Placed
2. Processing
3. Shipped
4. Delivered

## 🌍 Bilingual Support

- **Bangla** (বাংলা) - headings, labels
- **English** - descriptions, UI text
- Bangla font: Noto Serif Bengali
- English font: Inter

## 🚀 Getting Started

1. The app is ready to run
2. All routes are configured
3. Mock data is available for development
4. Ready for backend API integration

## 🔄 Future Enhancements

- Connect to real backend API
- Integrate actual payment gateways
- Add product reviews system
- Implement real-time chat support
- Add email notifications
- Multi-language support
- Advanced analytics

## 📝 Notes

- All components use modern React patterns (hooks, functional components)
- Type-safe with TypeScript interfaces
- Reusable component architecture
- Clean separation of concerns
- Mock data for development/demo
- Production-ready code structure

---

Built with ❤️ for স্বপ্নিল সাজ (Swapnil Saj) - Dreamy Fashion
