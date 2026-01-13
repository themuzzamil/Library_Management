"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getPool } from "@/lib/db";
import type { Member } from "@/lib/types";

const memberSchema = z.object({
  FullName: z.string().min(1, "Full name is required").max(150),
  Email: z.string().email("Invalid email").max(150).optional().nullable(),
  Phone: z.string().max(30).optional().nullable(),
  Address: z.string().max(300).optional().nullable(),
  MembershipNo: z.string().min(1, "Membership number is required").max(30),
});

export async function getMembers(): Promise<Member[]> {
  try {
    const pool = await getPool();
    const result = await pool.request().query<Member>(`
      SELECT MemberId, FullName, Email, Phone, Address, MembershipNo, JoinedAt, IsActive
      FROM dbo.Members
      ORDER BY JoinedAt DESC
    `);
    return result.recordset;
  } catch (error) {
    console.error("Error fetching members:", error);
    throw new Error("Failed to fetch members");
  }
}

export async function getActiveMembers(): Promise<Member[]> {
  try {
    const pool = await getPool();
    const result = await pool.request().query<Member>(`
      SELECT MemberId, FullName, Email, Phone, Address, MembershipNo, JoinedAt, IsActive
      FROM dbo.Members
      WHERE IsActive = 1
      ORDER BY FullName
    `);
    return result.recordset;
  } catch (error) {
    console.error("Error fetching active members:", error);
    throw new Error("Failed to fetch active members");
  }
}

export async function getMemberById(memberId: number): Promise<Member | null> {
  try {
    const pool = await getPool();
    const result = await pool.request().input("MemberId", memberId)
      .query<Member>(`
        SELECT MemberId, FullName, Email, Phone, Address, MembershipNo, JoinedAt, IsActive
        FROM dbo.Members
        WHERE MemberId = @MemberId
      `);
    return result.recordset[0] || null;
  } catch (error) {
    console.error("Error fetching member:", error);
    throw new Error("Failed to fetch member");
  }
}

export async function createMember(data: FormData) {
  try {
    const rawData = {
      FullName: data.get("FullName") as string,
      Email: (data.get("Email") as string) || null,
      Phone: (data.get("Phone") as string) || null,
      Address: (data.get("Address") as string) || null,
      MembershipNo: data.get("MembershipNo") as string,
    };

    const validated = memberSchema.parse(rawData);

    const pool = await getPool();
    await pool
      .request()
      .input("FullName", validated.FullName)
      .input("Email", validated.Email)
      .input("Phone", validated.Phone)
      .input("Address", validated.Address)
      .input("MembershipNo", validated.MembershipNo).query(`
        INSERT INTO dbo.Members (FullName, Email, Phone, Address, MembershipNo)
        VALUES (@FullName, @Email, @Phone, @Address, @MembershipNo)
      `);

    revalidatePath("/members");
    return { success: true, message: "Member created successfully" };
  } catch (error) {
    console.error("Error creating member:", error);
    if (error instanceof z.ZodError) {
      return { success: false, message: error.issues[0].message };
    }
    return { success: false, message: "Failed to create member" };
  }
}

export async function updateMember(memberId: number, data: FormData) {
  try {
    const rawData = {
      FullName: data.get("FullName") as string,
      Email: (data.get("Email") as string) || null,
      Phone: (data.get("Phone") as string) || null,
      Address: (data.get("Address") as string) || null,
      MembershipNo: data.get("MembershipNo") as string,
    };

    const validated = memberSchema.parse(rawData);

    const pool = await getPool();
    await pool
      .request()
      .input("MemberId", memberId)
      .input("FullName", validated.FullName)
      .input("Email", validated.Email)
      .input("Phone", validated.Phone)
      .input("Address", validated.Address)
      .input("MembershipNo", validated.MembershipNo).query(`
        UPDATE dbo.Members
        SET FullName = @FullName,
            Email = @Email,
            Phone = @Phone,
            Address = @Address,
            MembershipNo = @MembershipNo
        WHERE MemberId = @MemberId
      `);

    revalidatePath("/members");
    return { success: true, message: "Member updated successfully" };
  } catch (error) {
    console.error("Error updating member:", error);
    if (error instanceof z.ZodError) {
      return { success: false, message: error.issues[0].message };
    }
    return { success: false, message: "Failed to update member" };
  }
}

export async function toggleMemberStatus(memberId: number) {
  try {
    const pool = await getPool();
    await pool.request().input("MemberId", memberId).query(`
        UPDATE dbo.Members
        SET IsActive = CASE WHEN IsActive = 1 THEN 0 ELSE 1 END
        WHERE MemberId = @MemberId
      `);

    revalidatePath("/members");
    return { success: true, message: "Member status updated" };
  } catch (error) {
    console.error("Error toggling member status:", error);
    return { success: false, message: "Failed to update member status" };
  }
}
