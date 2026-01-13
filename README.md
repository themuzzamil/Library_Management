# Library Management System - Quick Start

## 🚀 Quick Start (5 Minutes)

### 1. Setup Database

Open SQL Server Management Studio (SSMS) and run:

```bash
# Use the provided SQL file
database-schema.sql
```

This creates the `LibraryDB` database with all tables, indexes, and sample data.

### 2. Configure Environment

Edit `.env.local` with your SQL Server credentials:

```env
DB_SERVER=localhost
DB_USER=your_username
DB_PASSWORD=your_password
```

### 3. Run Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## ✅ What's Included

### Pages

- **Dashboard** (`/dashboard`) - Overview stats and metrics
- **Books** (`/books`) - Manage book inventory
- **Members** (`/members`) - Manage library members
- **Loans** (`/loans`) - Issue and return books

### Features

✓ Full CRUD operations for Books, Members, and Loans
✓ **Transactional loan operations** (issue/return)
✓ Soft delete (toggle Active/Inactive status)
✓ Responsive design (desktop sidebar + mobile drawer)
✓ Real-time validation with Zod
✓ Parameterized SQL queries (SQL injection safe)
✓ Connection pooling for performance
✓ Professional UI with shadcn/ui

### Tech Stack

- **Next.js 14+** with App Router & Server Actions
- **TypeScript** for type safety
- **SQL Server** with transactional support
- **shadcn/ui** for beautiful components
- **Tailwind CSS** for styling
- **mssql** npm package for database access
- **Zod** for validation

## 📁 Project Structure

```
my-app/
├── app/
│   ├── actions/           # Server Actions (backend logic)
│   │   ├── books.ts
│   │   ├── members.ts
│   │   ├── loans.ts
│   │   └── dashboard.ts
│   ├── books/             # Books page
│   ├── members/           # Members page
│   ├── loans/             # Loans page
│   ├── dashboard/         # Dashboard page
│   └── layout.tsx         # App layout with sidebar
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── sidebar.tsx        # Desktop navigation
│   └── mobile-nav.tsx     # Mobile navigation
├── lib/
│   ├── db.ts              # Database connection pool
│   ├── types.ts           # TypeScript interfaces
│   └── utils.ts           # Utilities
├── database-schema.sql    # SQL Server schema
├── .env.local            # Database config
└── SETUP.md              # Detailed setup guide
```

## 🔑 Key Features Explained

### Transactional Loan Operations

When issuing a loan, the system:

1. Checks book availability
2. Creates loan record
3. Decrements `AvailableCopies`
   **All in one SQL transaction** - atomic and safe!

When returning a book:

1. Updates loan status to 'Returned'
2. Sets `ReturnedAt` timestamp
3. Increments `AvailableCopies`
   **All in one SQL transaction** - no data corruption!

### Soft Delete

Books and Members are never deleted from the database. Instead:

- `IsActive` flag is toggled to 0 (inactive)
- Maintains data integrity and history
- Can be reactivated anytime

### Security

- **Parameterized queries** prevent SQL injection
- **Zod validation** on all inputs
- **Environment variables** for sensitive data
- **Connection pooling** for efficiency

## 📖 Usage Examples

### Add a Book

1. Go to Books page
2. Click "Add Book"
3. Fill in details (Title, Author, ISBN, etc.)
4. Set Total Copies and Available Copies
5. Click "Create"

### Issue a Loan

1. Go to Loans page
2. Click "Issue Loan"
3. Select a book (with available copies)
4. Select a member
5. Set due date (defaults to 14 days)
6. Click "Issue Loan"

The system automatically:

- Validates book availability
- Decrements available copies
- Creates loan record
- Updates dashboard stats

### Return a Book

1. Go to Loans page
2. Find the active loan
3. Click "Return" button

The system automatically:

- Marks loan as returned
- Increments available copies
- Updates dashboard stats

## 🔧 Troubleshooting

**Database connection error?**

- Check SQL Server is running
- Verify credentials in `.env.local`
- Ensure TCP/IP is enabled (SQL Server Configuration Manager)
- Check port 1433 is open

**Build errors?**

```bash
rm -rf node_modules .next
npm install
npm run build
```

## 📚 Documentation

- **SETUP.md** - Comprehensive setup guide
- **database-schema.sql** - Complete SQL schema with sample data
- **.env.local** - Environment configuration template

## 🚢 Deployment Ready

The application is production-ready:

- ✅ TypeScript compiled without errors
- ✅ Optimized build created
- ✅ Environment variables configured
- ✅ Database schema with proper indexes
- ✅ Error handling implemented
- ✅ Input validation on all forms

Build for production:

```bash
npm run build
npm start
```

---

**Enjoy your Library Management System!** 📚

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
