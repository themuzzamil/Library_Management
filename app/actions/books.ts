"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getPool } from "@/lib/db";
import type { Book } from "@/lib/types";

const bookSchema = z.object({
  Title: z.string().min(1, "Title is required").max(200),
  Author: z.string().min(1, "Author is required").max(120),
  ISBN: z.string().max(20).optional().nullable(),
  Category: z.string().max(80).optional().nullable(),
  Publisher: z.string().max(120).optional().nullable(),
  PublishedYear: z.number().int().min(1000).max(9999).optional().nullable(),
  TotalCopies: z.number().int().min(0),
  AvailableCopies: z.number().int().min(0),
});

export async function getBooks(): Promise<Book[]> {
  try {
    const pool = await getPool();
    const result = await pool.request().query<Book>(`
      SELECT BookId, Title, Author, ISBN, Category, Publisher, PublishedYear,
             TotalCopies, AvailableCopies, CreatedAt, UpdatedAt, IsActive
      FROM dbo.Books
      ORDER BY CreatedAt DESC
    `);
    return result.recordset;
  } catch (error) {
    console.error("Error fetching books:", error);
    throw new Error("Failed to fetch books");
  }
}

export async function getActiveBooks(): Promise<Book[]> {
  try {
    const pool = await getPool();
    const result = await pool.request().query<Book>(`
      SELECT BookId, Title, Author, ISBN, Category, Publisher, PublishedYear,
             TotalCopies, AvailableCopies, CreatedAt, UpdatedAt, IsActive
      FROM dbo.Books
      WHERE IsActive = 1
      ORDER BY Title
    `);
    return result.recordset;
  } catch (error) {
    console.error("Error fetching active books:", error);
    throw new Error("Failed to fetch active books");
  }
}

export async function getBookById(bookId: number): Promise<Book | null> {
  try {
    const pool = await getPool();
    const result = await pool.request().input("BookId", bookId).query<Book>(`
        SELECT BookId, Title, Author, ISBN, Category, Publisher, PublishedYear,
               TotalCopies, AvailableCopies, CreatedAt, UpdatedAt, IsActive
        FROM dbo.Books
        WHERE BookId = @BookId
      `);
    return result.recordset[0] || null;
  } catch (error) {
    console.error("Error fetching book:", error);
    throw new Error("Failed to fetch book");
  }
}

export async function createBook(data: FormData) {
  try {
    const rawData = {
      Title: data.get("Title") as string,
      Author: data.get("Author") as string,
      ISBN: (data.get("ISBN") as string) || null,
      Category: (data.get("Category") as string) || null,
      Publisher: (data.get("Publisher") as string) || null,
      PublishedYear: data.get("PublishedYear")
        ? parseInt(data.get("PublishedYear") as string)
        : null,
      TotalCopies: parseInt(data.get("TotalCopies") as string),
      AvailableCopies: parseInt(data.get("AvailableCopies") as string),
    };

    const validated = bookSchema.parse(rawData);

    const pool = await getPool();
    await pool
      .request()
      .input("Title", validated.Title)
      .input("Author", validated.Author)
      .input("ISBN", validated.ISBN)
      .input("Category", validated.Category)
      .input("Publisher", validated.Publisher)
      .input("PublishedYear", validated.PublishedYear)
      .input("TotalCopies", validated.TotalCopies)
      .input("AvailableCopies", validated.AvailableCopies).query(`
        INSERT INTO dbo.Books (Title, Author, ISBN, Category, Publisher, PublishedYear, TotalCopies, AvailableCopies)
        VALUES (@Title, @Author, @ISBN, @Category, @Publisher, @PublishedYear, @TotalCopies, @AvailableCopies)
      `);

    revalidatePath("/books");
    return { success: true, message: "Book created successfully" };
  } catch (error) {
    console.error("Error creating book:", error);
    if (error instanceof z.ZodError) {
      return { success: false, message: error.issues[0].message };
    }
    return { success: false, message: "Failed to create book" };
  }
}

export async function updateBook(bookId: number, data: FormData) {
  try {
    const rawData = {
      Title: data.get("Title") as string,
      Author: data.get("Author") as string,
      ISBN: (data.get("ISBN") as string) || null,
      Category: (data.get("Category") as string) || null,
      Publisher: (data.get("Publisher") as string) || null,
      PublishedYear: data.get("PublishedYear")
        ? parseInt(data.get("PublishedYear") as string)
        : null,
      TotalCopies: parseInt(data.get("TotalCopies") as string),
      AvailableCopies: parseInt(data.get("AvailableCopies") as string),
    };

    const validated = bookSchema.parse(rawData);

    const pool = await getPool();
    await pool
      .request()
      .input("BookId", bookId)
      .input("Title", validated.Title)
      .input("Author", validated.Author)
      .input("ISBN", validated.ISBN)
      .input("Category", validated.Category)
      .input("Publisher", validated.Publisher)
      .input("PublishedYear", validated.PublishedYear)
      .input("TotalCopies", validated.TotalCopies)
      .input("AvailableCopies", validated.AvailableCopies).query(`
        UPDATE dbo.Books
        SET Title = @Title,
            Author = @Author,
            ISBN = @ISBN,
            Category = @Category,
            Publisher = @Publisher,
            PublishedYear = @PublishedYear,
            TotalCopies = @TotalCopies,
            AvailableCopies = @AvailableCopies,
            UpdatedAt = SYSUTCDATETIME()
        WHERE BookId = @BookId
      `);

    revalidatePath("/books");
    return { success: true, message: "Book updated successfully" };
  } catch (error) {
    console.error("Error updating book:", error);
    if (error instanceof z.ZodError) {
      return { success: false, message: error.issues[0].message };
    }
    return { success: false, message: "Failed to update book" };
  }
}

export async function toggleBookStatus(bookId: number) {
  try {
    const pool = await getPool();
    await pool.request().input("BookId", bookId).query(`
        UPDATE dbo.Books
        SET IsActive = CASE WHEN IsActive = 1 THEN 0 ELSE 1 END,
            UpdatedAt = SYSUTCDATETIME()
        WHERE BookId = @BookId
      `);

    revalidatePath("/books");
    return { success: true, message: "Book status updated" };
  } catch (error) {
    console.error("Error toggling book status:", error);
    return { success: false, message: "Failed to update book status" };
  }
}
