"use server";

import { getPool } from "@/lib/db";
import type { DashboardStats } from "@/lib/types";

export async function getDashboardStats(): Promise<DashboardStats> {
  try {
    const pool = await getPool();

    const result = await pool.request().query<DashboardStats>(`
      SELECT
        (SELECT COUNT(*) FROM dbo.Books WHERE IsActive = 1) AS activeBooks,
        (SELECT COUNT(*) FROM dbo.Members WHERE IsActive = 1) AS activeMembers,
        (SELECT COUNT(*) FROM dbo.Loans WHERE Status = 'Issued' AND ReturnedAt IS NULL) AS issuedBooks,
        (SELECT COUNT(*) FROM dbo.Books) AS totalBooks,
        (SELECT COUNT(*) FROM dbo.Members) AS totalMembers,
        (SELECT COUNT(*) FROM dbo.Loans WHERE Status = 'Issued' AND ReturnedAt IS NULL AND DueAt < SYSUTCDATETIME()) AS overdueLoans
    `);

    return result.recordset[0];
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    throw new Error("Failed to fetch dashboard stats");
  }
}
