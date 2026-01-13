import { getLoans } from "@/app/actions/loans";
import { getActiveBooks } from "@/app/actions/books";
import { getActiveMembers } from "@/app/actions/members";
import { LoansClient } from "./loans-client";

export const dynamic = "force-dynamic";

export default async function LoansPage() {
  const [loans, books, members] = await Promise.all([
    getLoans(),
    getActiveBooks(),
    getActiveMembers(),
  ]);

  return <LoansClient initialLoans={loans} books={books} members={members} />;
}
