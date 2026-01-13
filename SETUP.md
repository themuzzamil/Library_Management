# Library Management System - Setup Guide

## Overview

A complete, production-quality Library Management System built with Next.js 14+, TypeScript, SQL Server, and shadcn/ui.

## Prerequisites

- Node.js 18+ and npm
- Microsoft SQL Server (SSMS) with SQL Authentication enabled
- A SQL Server instance running and accessible

## Step 1: Database Setup

### 1.1 Create the Database

Open SQL Server Management Studio (SSMS) and execute the following SQL script:

```sql
CREATE DATABASE LibraryDB;
GO
USE LibraryDB;
GO

CREATE TABLE dbo.Books (
    BookId            INT IDENTITY(1,1) PRIMARY KEY,
    Title             NVARCHAR(200) NOT NULL,
    Author            NVARCHAR(120) NOT NULL,
    ISBN              NVARCHAR(20)  NULL,
    Category          NVARCHAR(80)  NULL,
    Publisher         NVARCHAR(120) NULL,
    PublishedYear     INT           NULL,
    TotalCopies       INT           NOT NULL CONSTRAINT CK_Books_TotalCopies CHECK (TotalCopies >= 0),
    AvailableCopies   INT           NOT NULL CONSTRAINT CK_Books_AvailableCopies CHECK (AvailableCopies >= 0),
    CreatedAt         DATETIME2     NOT NULL CONSTRAINT DF_Books_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt         DATETIME2     NOT NULL CONSTRAINT DF_Books_UpdatedAt DEFAULT SYSUTCDATETIME(),
    IsActive          BIT           NOT NULL CONSTRAINT DF_Books_IsActive DEFAULT (1)
);
GO
CREATE UNIQUE INDEX IX_Books_ISBN_UQ ON dbo.Books(ISBN) WHERE ISBN IS NOT NULL;
GO
CREATE INDEX IX_Books_Title_Author ON dbo.Books(Title, Author);
GO

CREATE TABLE dbo.Members (
    MemberId      INT IDENTITY(1,1) PRIMARY KEY,
    FullName      NVARCHAR(150) NOT NULL,
    Email         NVARCHAR(150) NULL,
    Phone         NVARCHAR(30)  NULL,
    Address       NVARCHAR(300) NULL,
    MembershipNo  NVARCHAR(30)  NOT NULL,
    JoinedAt      DATETIME2     NOT NULL CONSTRAINT DF_Members_JoinedAt DEFAULT SYSUTCDATETIME(),
    IsActive      BIT           NOT NULL CONSTRAINT DF_Members_IsActive DEFAULT (1)
);
GO
CREATE UNIQUE INDEX IX_Members_MembershipNo_UQ ON dbo.Members(MembershipNo);
GO
CREATE UNIQUE INDEX IX_Members_Email_UQ ON dbo.Members(Email) WHERE Email IS NOT NULL;
GO

CREATE TABLE dbo.Loans (
    LoanId        INT IDENTITY(1,1) PRIMARY KEY,
    BookId        INT NOT NULL,
    MemberId      INT NOT NULL,
    IssuedAt      DATETIME2 NOT NULL CONSTRAINT DF_Loans_IssuedAt DEFAULT SYSUTCDATETIME(),
    DueAt         DATETIME2 NOT NULL,
    ReturnedAt    DATETIME2 NULL,
    Status        NVARCHAR(20) NOT NULL CONSTRAINT DF_Loans_Status DEFAULT ('Issued'),
    Notes         NVARCHAR(300) NULL,

    CONSTRAINT FK_Loans_Books FOREIGN KEY (BookId) REFERENCES dbo.Books(BookId),
    CONSTRAINT FK_Loans_Members FOREIGN KEY (MemberId) REFERENCES dbo.Members(MemberId),
    CONSTRAINT CK_Loans_Status CHECK (Status IN ('Issued','Returned','Overdue'))
);
GO
CREATE INDEX IX_Loans_Book_Status ON dbo.Loans(BookId, Status);
CREATE INDEX IX_Loans_Member_Status ON dbo.Loans(MemberId, Status);
CREATE INDEX IX_Loans_DueAt ON dbo.Loans(DueAt);
GO

CREATE VIEW dbo.vw_ActiveLoans
AS
SELECT
  l.LoanId, l.BookId, b.Title, b.Author,
  l.MemberId, m.FullName,
  l.IssuedAt, l.DueAt, l.Status
FROM dbo.Loans l
JOIN dbo.Books b ON b.BookId = l.BookId
JOIN dbo.Members m ON m.MemberId = l.MemberId
WHERE l.ReturnedAt IS NULL AND l.Status = 'Issued';
GO
```

### 1.2 (Optional) Insert Sample Data

```sql
USE LibraryDB;
GO

-- Sample Books
INSERT INTO dbo.Books (Title, Author, ISBN, Category, Publisher, PublishedYear, TotalCopies, AvailableCopies)
VALUES
('The Great Gatsby', 'F. Scott Fitzgerald', '9780743273565', 'Fiction', 'Scribner', 1925, 5, 5),
('To Kill a Mockingbird', 'Harper Lee', '9780061120084', 'Fiction', 'Harper Perennial', 1960, 3, 3),
('1984', 'George Orwell', '9780451524935', 'Fiction', 'Signet Classic', 1949, 4, 4),
('Clean Code', 'Robert C. Martin', '9780132350884', 'Technology', 'Prentice Hall', 2008, 2, 2);

-- Sample Members
INSERT INTO dbo.Members (FullName, Email, Phone, Address, MembershipNo)
VALUES
('John Smith', 'john.smith@email.com', '555-0101', '123 Main St, City', 'MEM001'),
('Jane Doe', 'jane.doe@email.com', '555-0102', '456 Oak Ave, City', 'MEM002'),
('Bob Johnson', 'bob.j@email.com', '555-0103', '789 Pine Rd, City', 'MEM003');
GO
```

## Step 2: Configure Environment Variables

Edit the `.env.local` file in the project root with your SQL Server credentials:

```env
DB_SERVER=localhost
DB_PORT=1433
DB_DATABASE=LibraryDB
DB_USER=your_sql_username
DB_PASSWORD=your_sql_password
DB_ENCRYPT=true
DB_TRUST_SERVER_CERTIFICATE=true
```

**Important Notes:**

- Replace `your_sql_username` and `your_sql_password` with your actual SQL Server login credentials
- If using a named instance, use format: `localhost\\INSTANCENAME` for DB_SERVER
- For remote servers, replace `localhost` with the server address
- Set `DB_TRUST_SERVER_CERTIFICATE=false` in production with valid SSL certificates

## Step 3: Install Dependencies

The dependencies have already been installed, but if you need to reinstall:

```bash
cd my-app
npm install
```

Dependencies include:

- `next` - Next.js framework
- `react` & `react-dom` - React library
- `mssql` - SQL Server client for Node.js
- `zod` - Schema validation
- `@radix-ui/*` - shadcn/ui component primitives
- `tailwindcss` - Styling
- `lucide-react` - Icons

## Step 4: Run the Development Server

```bash
cd my-app
npm run dev
```

The application will start on `http://localhost:3000`

## Step 5: Verify Installation

1. Open your browser and navigate to `http://localhost:3000`
2. You should be automatically redirected to `/dashboard`
3. Verify the dashboard displays stats (even if zeros)
4. Navigate through all pages:
   - Dashboard: `/dashboard`
   - Books: `/books`
   - Members: `/members`
   - Loans: `/loans`

## Features

### Dashboard (`/dashboard`)

- View key metrics: Active Books, Active Members, Issued Books, Overdue Loans
- Quick overview of library statistics
- Alert for overdue loans

### Books (`/books`)

- **List all books** with details (Title, Author, ISBN, Category, etc.)
- **Add new books** with complete information
- **Edit existing books**
- **Toggle book status** (Active/Inactive) - soft delete
- View available vs total copies

### Members (`/members`)

- **List all members** with contact information
- **Add new members** with membership numbers
- **Edit member details**
- **Toggle member status** (Active/Inactive) - soft delete
- Track join dates

### Loans (`/loans`)

- **View all loans** with book and member details
- **Issue new loans** - Transactional operation:
  - Validates book availability
  - Inserts loan record
  - Decrements available copies atomically
- **Return books** - Transactional operation:
  - Updates loan status
  - Increments available copies atomically
- **Track overdue loans** - automatically highlighted
- View loan history

## Business Rules Implemented

1. **Transactional Loan Issuing**:

   - Book availability is checked
   - Loan record is created
   - Book's AvailableCopies is decremented
   - All operations are atomic (SQL Transaction)

2. **Transactional Book Returns**:

   - Loan is marked as returned
   - ReturnedAt timestamp is set
   - Book's AvailableCopies is incremented
   - All operations are atomic (SQL Transaction)

3. **Soft Deletes**:

   - Books and Members are never hard deleted
   - IsActive flag is toggled instead
   - Maintains data integrity and history

4. **Validation**:
   - Server-side validation using Zod schemas
   - Input sanitization
   - Parameterized queries (no SQL injection risk)

## Architecture

### Tech Stack

- **Frontend**: Next.js 14+ with App Router, React Server Components
- **Backend**: Next.js Server Actions (no separate API layer)
- **Database**: Microsoft SQL Server with connection pooling
- **UI**: shadcn/ui components with Tailwind CSS
- **Validation**: Zod schemas
- **Icons**: Lucide React

### File Structure

```
my-app/
├── app/
│   ├── actions/          # Server Actions
│   │   ├── books.ts
│   │   ├── members.ts
│   │   ├── loans.ts
│   │   └── dashboard.ts
│   ├── books/            # Books page
│   ├── members/          # Members page
│   ├── loans/            # Loans page
│   ├── dashboard/        # Dashboard page
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home (redirects to dashboard)
│   └── globals.css       # Global styles
├── components/
│   ├── ui/               # shadcn/ui components
│   ├── sidebar.tsx       # Desktop sidebar
│   └── mobile-nav.tsx    # Mobile navigation
├── lib/
│   ├── db.ts             # Database connection pool
│   ├── types.ts          # TypeScript interfaces
│   └── utils.ts          # Utility functions
├── .env.local            # Environment variables (not in git)
└── package.json
```

## Security Features

1. **Parameterized Queries**: All database queries use parameterized inputs to prevent SQL injection
2. **Input Validation**: Zod schemas validate all user inputs
3. **Connection Pooling**: Efficient database connection management
4. **Environment Variables**: Sensitive data stored in `.env.local` (not committed to git)

## Troubleshooting

### Database Connection Issues

- Verify SQL Server is running
- Check SQL Server Authentication is enabled
- Confirm username/password are correct
- Ensure TCP/IP protocol is enabled in SQL Server Configuration Manager
- Check firewall settings allow port 1433

### Build/Runtime Errors

- Delete `node_modules` and `.next` folder, then run `npm install` and `npm run dev`
- Verify all environment variables in `.env.local` are correct
- Check Node.js version is 18 or higher

### UI Not Loading

- Clear browser cache
- Check console for JavaScript errors
- Verify all components are properly imported

## Production Deployment

### Build for Production

```bash
npm run build
npm start
```

### Environment Variables for Production

- Set `DB_ENCRYPT=true`
- Set `DB_TRUST_SERVER_CERTIFICATE=false`
- Use proper SSL certificates
- Store credentials securely (Azure Key Vault, AWS Secrets Manager, etc.)

### Recommended Hosting

- **Vercel** (optimized for Next.js)
- **Azure App Service** (good integration with Azure SQL)
- **AWS Amplify** or **EC2**

## Support

For issues or questions:

1. Check the console logs for detailed error messages
2. Verify database connectivity
3. Ensure all environment variables are set correctly
4. Review the SQL Server error logs if database issues persist

## License

This is a demonstration project for educational purposes.
