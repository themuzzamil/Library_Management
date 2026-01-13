-- =============================================
-- Library Management System Database Schema
-- Microsoft SQL Server
-- =============================================

-- Create Database
CREATE DATABASE LibraryDB;
GO

USE LibraryDB;
GO

-- =============================================
-- Table: Books
-- =============================================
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

-- Indexes for Books
CREATE UNIQUE INDEX IX_Books_ISBN_UQ ON dbo.Books(ISBN) WHERE ISBN IS NOT NULL;
GO

CREATE INDEX IX_Books_Title_Author ON dbo.Books(Title, Author);
GO

-- =============================================
-- Table: Members
-- =============================================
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

-- Indexes for Members
CREATE UNIQUE INDEX IX_Members_MembershipNo_UQ ON dbo.Members(MembershipNo);
GO

CREATE UNIQUE INDEX IX_Members_Email_UQ ON dbo.Members(Email) WHERE Email IS NOT NULL;
GO

-- =============================================
-- Table: Loans
-- =============================================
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

-- Indexes for Loans
CREATE INDEX IX_Loans_Book_Status ON dbo.Loans(BookId, Status);
CREATE INDEX IX_Loans_Member_Status ON dbo.Loans(MemberId, Status);
CREATE INDEX IX_Loans_DueAt ON dbo.Loans(DueAt);
GO

-- =============================================
-- View: Active Loans
-- =============================================
CREATE VIEW dbo.vw_ActiveLoans
AS
SELECT
  l.LoanId, 
  l.BookId, 
  b.Title, 
  b.Author,
  l.MemberId, 
  m.FullName,
  l.IssuedAt, 
  l.DueAt, 
  l.Status
FROM dbo.Loans l
JOIN dbo.Books b ON b.BookId = l.BookId
JOIN dbo.Members m ON m.MemberId = l.MemberId
WHERE l.ReturnedAt IS NULL AND l.Status = 'Issued';
GO

-- =============================================
-- Sample Data (Optional)
-- =============================================

-- Sample Books
INSERT INTO dbo.Books (Title, Author, ISBN, Category, Publisher, PublishedYear, TotalCopies, AvailableCopies)
VALUES 
('The Great Gatsby', 'F. Scott Fitzgerald', '9780743273565', 'Fiction', 'Scribner', 1925, 5, 5),
('To Kill a Mockingbird', 'Harper Lee', '9780061120084', 'Fiction', 'Harper Perennial', 1960, 3, 3),
('1984', 'George Orwell', '9780451524935', 'Fiction', 'Signet Classic', 1949, 4, 4),
('Clean Code', 'Robert C. Martin', '9780132350884', 'Technology', 'Prentice Hall', 2008, 2, 2),
('The Pragmatic Programmer', 'Andrew Hunt', '9780135957059', 'Technology', 'Addison-Wesley', 2019, 3, 3);

-- Sample Members
INSERT INTO dbo.Members (FullName, Email, Phone, Address, MembershipNo)
VALUES 
('John Smith', 'john.smith@email.com', '555-0101', '123 Main St, City', 'MEM001'),
('Jane Doe', 'jane.doe@email.com', '555-0102', '456 Oak Ave, City', 'MEM002'),
('Bob Johnson', 'bob.j@email.com', '555-0103', '789 Pine Rd, City', 'MEM003'),
('Alice Williams', 'alice.w@email.com', '555-0104', '321 Elm St, City', 'MEM004');
GO

-- Verification Queries
SELECT COUNT(*) AS TotalBooks FROM dbo.Books;
SELECT COUNT(*) AS TotalMembers FROM dbo.Members;
SELECT * FROM dbo.Books ORDER BY Title;
SELECT * FROM dbo.Members ORDER BY FullName;
GO
