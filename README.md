# ByKeerah eCommerce Platform - Development Guidelines

## Project Overview

ByKeerah is a premium luxury fashion eCommerce platform built with Next.js, featuring:

- Modern, elegant design for luxury fashion
- Customer management & authentication
- Advanced admin dashboard
- Staff assignment system
- WhatsApp integration
- Payment processing (Paystack, Flutterwave, Stripe)
- Automated invoicing
- Order management
- Wishlist & loyalty system
- Analytics

## Tech Stack

- **Frontend**: Next.js, TypeScript, TailwindCSS, Framer Motion, shadcn/ui
- **State Management**: Zustand
- **Data Fetching**: TanStack Query
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Next Auth
- **File Storage**: Cloudinary
- **Payments**: Paystack, Flutterwave, Stripe
- **Hosting**: Vercel (frontend), Railway/AWS (backend)

## Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Setup Environment**
   - Copy `.env.example` to `.env.local`
   - Fill in all required API keys and configuration

3. **Database Setup**
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```

4. **Development Server**
   ```bash
   npm run dev
   ```

5. **Build for Production**
   ```bash
   npm run build
   npm start
   ```

## Project Structure

```
src/
├── components/          # Reusable React components
│   ├── ui/             # shadcn/ui components
│   ├── layout/         # Layout components (Header, Footer, Sidebar)
│   ├── product/        # Product-related components
│   ├── checkout/       # Checkout flow components
│   ├── admin/          # Admin dashboard components
│   └── common/         # Shared components
├── pages/              # Next.js pages and API routes
│   ├── api/           # Backend API endpoints
│   ├── admin/         # Admin routes
│   ├── staff/         # Staff portal routes
│   ├── product/       # Product pages
│   └── index.tsx      # Homepage
├── styles/            # Global styles
├── hooks/             # Custom React hooks
├── store/             # Zustand store (state management)
├── utils/             # Utility functions
├── types/             # TypeScript type definitions
├── lib/               # Helper libraries
└── public/            # Static assets
```

## Key Features Implementation

### 1. Authentication
- NextAuth for user authentication
- Role-based access control (Customer, Staff, Admin, Manager, Super Admin)
- Protected API routes

### 2. Product Management
- Category system
- Product variants (size, color)
- Images & video support
- Size charts
- Custom measurements

### 3. Order Management
- Order tracking
- Automated invoicing
- Multi-channel notifications (Email, WhatsApp, WeChat)
- Order status workflow

### 4. Staff Assignment
- Automatic order assignment
- Staff dashboard
- WhatsApp notifications
- Performance tracking

### 5. Admin Dashboard
- Product management
- Bulk operations
- Order management
- Customer database
- Analytics & reporting
- Coupon management

### 6. Payments
- Paystack integration
- Flutterwave integration
- Stripe integration (optional)
- Secure payment processing

### 7. WhatsApp Integration
- Business API integration
- Automated notifications
- Customer communication
- Staff notifications

## Development Workflow

### Adding a New Component

1. Create component in `src/components/`
2. Use TypeScript for type safety
3. Follow the component naming convention
4. Export from component's index file

### Adding a New API Route

1. Create in `src/pages/api/`
2. Implement proper error handling
3. Validate requests
4. Use Prisma for database operations
5. Implement authentication where needed

### Database Changes

1. Update `prisma/schema.prisma`
2. Run: `npm run prisma:migrate`
3. Update related API endpoints

## Environment Variables

See `.env.example` for all required variables. Critical ones:

- `DATABASE_URL`: PostgreSQL connection string
- `NEXTAUTH_SECRET`: Session secret
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`: Cloudinary setup
- Payment gateway keys (Paystack, Flutterwave)
- `WHATSAPP_ACCESS_TOKEN`: WhatsApp Business API token

## Coding Standards

- Use TypeScript for all files
- Follow ESLint configuration
- Use TailwindCSS for styling
- Use Framer Motion for animations
- Implement proper error handling
- Write reusable components
- Use custom hooks for logic

## Performance Optimization

- Image optimization with Next.js Image
- Lazy loading for images & components
- Code splitting
- CSS minification
- Static generation where possible
- Dynamic imports for heavy components

## Security

- Validate all inputs
- Use environment variables for secrets
- Implement rate limiting on API routes
- Secure payment handling
- SQL injection prevention with Prisma
- XSS protection with proper escaping

## Deployment

### Frontend (Vercel)
- Connected to GitHub repository
- Auto-deploy on push to main branch
- Environment variables configured in Vercel dashboard

### Backend & Database
- Use Railway/Supabase/AWS for backend
- PostgreSQL database
- Environment variables for all secrets

## Useful Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - TypeScript type checking
- `npm run prisma:studio` - Open Prisma Studio

## API Documentation

API endpoints are organized by feature:

- `/api/auth/` - Authentication endpoints
- `/api/products/` - Product management
- `/api/orders/` - Order management
- `/api/users/` - User management
- `/api/payments/` - Payment processing
- `/api/admin/` - Admin operations
- `/api/staff/` - Staff operations

## Testing

- Unit tests for utilities
- Integration tests for API routes
- Component tests with React Testing Library

## Support & Documentation

For detailed documentation on specific features, see:

- Product System: `docs/products.md`
- Order Management: `docs/orders.md`
- Payment Integration: `docs/payments.md`
- WhatsApp Setup: `docs/whatsapp.md`
- Admin Dashboard: `docs/admin.md`
- Staff Portal: `docs/staff.md`
