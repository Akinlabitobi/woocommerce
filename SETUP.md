# ByKeerah - Environment Setup Guide

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database
- npm or yarn package manager

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Copy `.env.example` to `.env.local` and fill in all required variables:

```bash
cp .env.example .env.local
```

**Required Variables:**

- `DATABASE_URL`: PostgreSQL connection string
- `NEXTAUTH_URL`: Your application URL
- `NEXTAUTH_SECRET`: Session encryption secret (generate with: `openssl rand -base64 32`)
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`: Cloudinary account
- `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`: Paystack API key
- `NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY`: Flutterwave API key

### 3. Database Setup

```bash
# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Optional: Seed database with initial data
npm run prisma:seed
```

### 4. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` in your browser.

## Database Migrations

### Create a New Migration

```bash
npm run prisma:migrate -- --name migration_name
```

### View Database

```bash
npm run prisma:studio
```

## Building for Production

```bash
npm run build
npm start
```

## Deployment

### Vercel (Recommended for Frontend)

1. Connect GitHub repository
2. Configure environment variables in Vercel dashboard
3. Deploy automatically on push

### Railway/AWS/DigitalOcean (Backend)

1. Set up PostgreSQL database
2. Deploy Next.js application
3. Configure environment variables

## Troubleshooting

### Port Already in Use

```bash
npm run dev -- -p 3001
```

### Database Connection Issues

- Verify `DATABASE_URL` is correct
- Ensure PostgreSQL is running
- Check network connectivity

### Module Not Found

```bash
rm -rf node_modules package-lock.json
npm install
```

## Support

For more information, see [README.md](../README.md)
