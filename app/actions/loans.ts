"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getPool, sql } from "@/lib/db";
import type { LoanWithDetails } from "@/lib/types";

const issueLoanSchema = z.object({
  BookId: z.number().int().positive("Book is required"),
  MemberId: z.number().int().positive("Member is required"),
  DueAt: z.string().min(1, "Due date is required"),
  Notes: z.string().max(300).optional().nullable(),
});

export async function getLoans(): Promise<LoanWithDetails[]> {
  try {
    const pool = await getPool();
    const result = await pool.request().query<LoanWithDetails>(`
      SELECT 
        l.LoanId, 
        l.BookId, 
        b.Title AS BookTitle,
        b.Author AS BookAuthor,
        l.MemberId, 
        m.FullName AS MemberName,
        l.IssuedAt, 
        l.DueAt, 
        l.ReturnedAt, 
        l.Status, 
        l.Notes
      FROM dbo.Loans l
      INNER JOIN dbo.Books b ON l.BookId = b.BookId
      INNER JOIN dbo.Members m ON l.MemberId = m.MemberId
      ORDER BY l.IssuedAt DESC
    `);
    return result.recordset;
  } catch (error) {
    console.error("Error fetching loans:", error);
    throw new Error("Failed to fetch loans");
  }
}

export async function getActiveLoans(): Promise<LoanWithDetails[]> {
  try {
    const pool = await getPool();
    const result = await pool.request().query<LoanWithDetails>(`
      SELECT 
        l.LoanId, 
        l.BookId, 
        b.Title AS BookTitle,
        b.Author AS BookAuthor,
        l.MemberId, 
        m.FullName AS MemberName,
        l.IssuedAt, 
        l.DueAt, 
        l.ReturnedAt, 
        l.Status, 
        l.Notes
      FROM dbo.Loans l
      INNER JOIN dbo.Books b ON l.BookId = b.BookId
      INNER JOIN dbo.Members m ON l.MemberId = m.MemberId
      WHERE l.ReturnedAt IS NULL AND l.Status = 'Issued'
      ORDER BY l.DueAt ASC
    `);
    return result.recordset;
  } catch (error) {
    console.error("Error fetching active loans:", error);
    throw new Error("Failed to fetch active loans");
  }
}

export async function issueLoan(data: FormData) {
  const pool = await getPool();
  const transaction = new sql.Transaction(pool);

  try {
    const rawData = {
      BookId: parseInt(data.get("BookId") as string),
      MemberId: parseInt(data.get("MemberId") as string),
      DueAt: data.get("DueAt") as string,
      Notes: (data.get("Notes") as string) || null,
    };

    const validated = issueLoanSchema.parse(rawData);

    await transaction.begin();

    // Check if book has available copies
    const checkRequest = new sql.Request(transaction);
    checkRequest.input("BookId", sql.Int, validated.BookId);

    const checkResult = await checkRequest.query<{
      AvailableCopies: number;
      IsActive: boolean;
    }>(`
      SELECT AvailableCopies, IsActive
      FROM dbo.Books
      WHERE BookId = @BookId
    `);

    if (!checkResult.recordset[0]) {
      await transaction.rollback();
      return { success: false, message: "Book not found" };
    }

    if (!checkResult.recordset[0].IsActive) {
      await transaction.rollback();
      return { success: false, message: "Book is not active" };
    }

    if (checkResult.recordset[0].AvailableCopies <= 0) {
      await transaction.rollback();
      return { success: false, message: "No copies available" };
    }

    // Insert loan
    const insertRequest = new sql.Request(transaction);
    insertRequest.input("BookId", sql.Int, validated.BookId);
    insertRequest.input("MemberId", sql.Int, validated.MemberId);
    insertRequest.input("DueAt", sql.DateTime2, new Date(validated.DueAt));
    insertRequest.input("Notes", sql.NVarChar(300), validated.Notes);

    await insertRequest.query(`
      INSERT INTO dbo.Loans (BookId, MemberId, DueAt, Notes, Status)
      VALUES (@BookId, @MemberId, @DueAt, @Notes, 'Issued')
    `);

    // Decrement available copies
    const updateRequest = new sql.Request(transaction);
    updateRequest.input("BookId", sql.Int, validated.BookId);

    await updateRequest.query(`
      UPDATE dbo.Books
      SET AvailableCopies = AvailableCopies - 1,
          UpdatedAt = SYSUTCDATETIME()
      WHERE BookId = @BookId
    `);

    await transaction.commit();
    revalidatePath("/loans");
    revalidatePath("/books");
    revalidatePath("/dashboard");

    return { success: true, message: "Loan issued successfully" };
  } catch (error) {
    await transaction.rollback();
    console.error("Error issuing loan:", error);
    if (error instanceof z.ZodError) {
      return { success: false, message: error.issues[0].message };
    }
    return { success: false, message: "Failed to issue loan" };
  }
}

export async function returnLoan(loanId: number) {
  const pool = await getPool();
  const transaction = new sql.Transaction(pool);

  try {
    await transaction.begin();

    // Get loan details
    const getLoanRequest = new sql.Request(transaction);
    getLoanRequest.input("LoanId", sql.Int, loanId);

    const loanResult = await getLoanRequest.query<{
      BookId: number;
      Status: string;
      ReturnedAt: Date | null;
    }>(`
      SELECT BookId, Status, ReturnedAt
      FROM dbo.Loans
      WHERE LoanId = @LoanId
    `);

    if (!loanResult.recordset[0]) {
      await transaction.rollback();
      return { success: false, message: "Loan not found" };
    }

    if (loanResult.recordset[0].ReturnedAt !== null) {
      await transaction.rollback();
      return { success: false, message: "Loan already returned" };
    }

    const bookId = loanResult.recordset[0].BookId;

    // Update loan status
    const updateLoanRequest = new sql.Request(transaction);
    updateLoanRequest.input("LoanId", sql.Int, loanId);

    await updateLoanRequest.query(`
      UPDATE dbo.Loans
      SET ReturnedAt = SYSUTCDATETIME(),
          Status = 'Returned'
      WHERE LoanId = @LoanId
    `);

    // Increment available copies
    const updateBookRequest = new sql.Request(transaction);
    updateBookRequest.input("BookId", sql.Int, bookId);

    await updateBookRequest.query(`
      UPDATE dbo.Books
      SET AvailableCopies = AvailableCopies + 1,
          UpdatedAt = SYSUTCDATETIME()
      WHERE BookId = @BookId
    `);

    await transaction.commit();
    revalidatePath("/loans");
    revalidatePath("/books");
    revalidatePath("/dashboard");

    return { success: true, message: "Book returned successfully" };
  } catch (error) {
    await transaction.rollback();
    console.error("Error returning loan:", error);
    return { success: false, message: "Failed to return book" };
  }
}
