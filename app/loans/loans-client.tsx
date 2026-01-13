"use client";

import { useState } from "react";
import { Plus, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { LoanWithDetails, Book, Member } from "@/lib/types";
import { issueLoan, returnLoan } from "@/app/actions/loans";

interface LoansClientProps {
  initialLoans: LoanWithDetails[];
  books: Book[];
  members: Member[];
}

export function LoansClient({
  initialLoans,
  books,
  members,
}: LoansClientProps) {
  const [loans, setLoans] = useState<LoanWithDetails[]>(initialLoans);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);

    try {
      const result = await issueLoan(formData);

      if (result.success) {
        toast.success(result.message);
        setIsDialogOpen(false);
        window.location.reload();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReturn = async (loanId: number) => {
    try {
      const result = await returnLoan(loanId);
      if (result.success) {
        toast.success(result.message);
        window.location.reload();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  const getDefaultDueDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 14); // Default 14 days from now
    return date.toISOString().split("T")[0];
  };

  const isOverdue = (dueAt: Date, returnedAt: Date | null, status: string) => {
    if (returnedAt || status === "Returned") return false;
    return new Date(dueAt) < new Date();
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Loans</h1>
            <p className="text-gray-500 mt-1">Track book loans and returns</p>
          </div>
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Issue Loan
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Loans</CardTitle>
            <CardDescription>Total: {loans.length} loan(s)</CardDescription>
          </CardHeader>
          <CardContent>
            {loans.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">
                  No loans found. Issue your first loan!
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Book</TableHead>
                      <TableHead>Member</TableHead>
                      <TableHead>Issued</TableHead>
                      <TableHead>Due</TableHead>
                      <TableHead>Returned</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loans.map((loan) => {
                      const overdue = isOverdue(
                        loan.DueAt,
                        loan.ReturnedAt,
                        loan.Status
                      );
                      return (
                        <TableRow key={loan.LoanId}>
                          <TableCell>
                            <div className="font-medium">{loan.BookTitle}</div>
                            <div className="text-sm text-gray-500">
                              {loan.BookAuthor}
                            </div>
                          </TableCell>
                          <TableCell>{loan.MemberName}</TableCell>
                          <TableCell>
                            {new Date(loan.IssuedAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <span
                              className={
                                overdue ? "text-red-600 font-medium" : ""
                              }
                            >
                              {new Date(loan.DueAt).toLocaleDateString()}
                            </span>
                          </TableCell>
                          <TableCell>
                            {loan.ReturnedAt
                              ? new Date(loan.ReturnedAt).toLocaleDateString()
                              : "-"}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                loan.Status === "Returned"
                                  ? "secondary"
                                  : overdue
                                  ? "destructive"
                                  : "default"
                              }
                            >
                              {overdue && loan.Status === "Issued"
                                ? "Overdue"
                                : loan.Status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            {loan.Status === "Issued" && !loan.ReturnedAt && (
                              <Button
                                size="sm"
                                onClick={() => handleReturn(loan.LoanId)}
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Return
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Issue New Loan</DialogTitle>
            <DialogDescription>
              Select book and member to issue a loan
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="BookId">Book *</Label>
                <select
                  id="BookId"
                  name="BookId"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  required
                >
                  <option value="">Select a book</option>
                  {books.map((book) => (
                    <option key={book.BookId} value={book.BookId}>
                      {book.Title} - {book.Author} (Available:{" "}
                      {book.AvailableCopies})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="MemberId">Member *</Label>
                <select
                  id="MemberId"
                  name="MemberId"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  required
                >
                  <option value="">Select a member</option>
                  {members.map((member) => (
                    <option key={member.MemberId} value={member.MemberId}>
                      {member.FullName} ({member.MembershipNo})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="DueAt">Due Date *</Label>
                <Input
                  id="DueAt"
                  name="DueAt"
                  type="date"
                  defaultValue={getDefaultDueDate()}
                  required
                />
              </div>
              <div>
                <Label htmlFor="Notes">Notes</Label>
                <Textarea
                  id="Notes"
                  name="Notes"
                  maxLength={300}
                  rows={3}
                  placeholder="Optional notes..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Issuing..." : "Issue Loan"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
