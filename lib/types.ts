export interface Book {
  BookId: number;
  Title: string;
  Author: string;
  ISBN: string | null;
  Category: string | null;
  Publisher: string | null;
  PublishedYear: number | null;
  TotalCopies: number;
  AvailableCopies: number;
  CreatedAt: Date;
  UpdatedAt: Date;
  IsActive: boolean;
}

export interface Member {
  MemberId: number;
  FullName: string;
  Email: string | null;
  Phone: string | null;
  Address: string | null;
  MembershipNo: string;
  JoinedAt: Date;
  IsActive: boolean;
}

export interface Loan {
  LoanId: number;
  BookId: number;
  MemberId: number;
  IssuedAt: Date;
  DueAt: Date;
  ReturnedAt: Date | null;
  Status: "Issued" | "Returned" | "Overdue";
  Notes: string | null;
}

export interface LoanWithDetails {
  LoanId: number;
  BookId: number;
  BookTitle: string;
  BookAuthor: string;
  MemberId: number;
  MemberName: string;
  IssuedAt: Date;
  DueAt: Date;
  ReturnedAt: Date | null;
  Status: string;
  Notes: string | null;
}

export interface DashboardStats {
  activeBooks: number;
  activeMembers: number;
  issuedBooks: number;
  totalBooks: number;
  totalMembers: number;
  overdueLoans: number;
}
