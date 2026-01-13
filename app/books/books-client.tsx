"use client";

import { useState } from "react";
import { Plus, Edit, MoreVertical } from "lucide-react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Book } from "@/lib/types";
import { createBook, updateBook, toggleBookStatus } from "@/app/actions/books";

interface BooksClientProps {
  initialBooks: Book[];
}

export function BooksClient({ initialBooks }: BooksClientProps) {
  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);

    try {
      const result = editingBook
        ? await updateBook(editingBook.BookId, formData)
        : await createBook(formData);

      if (result.success) {
        toast.success(result.message);
        setIsDialogOpen(false);
        setEditingBook(null);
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

  const handleToggleStatus = async (bookId: number) => {
    try {
      const result = await toggleBookStatus(bookId);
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

  const openDialog = (book?: Book) => {
    setEditingBook(book || null);
    setIsDialogOpen(true);
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Books</h1>
            <p className="text-gray-500 mt-1">Manage your book inventory</p>
          </div>
          <Button onClick={() => openDialog()}>
            <Plus className="h-4 w-4 mr-2" />
            Add Book
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Books</CardTitle>
            <CardDescription>Total: {books.length} book(s)</CardDescription>
          </CardHeader>
          <CardContent>
            {books.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">
                  No books found. Add your first book!
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Author</TableHead>
                      <TableHead>ISBN</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Available</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {books.map((book) => (
                      <TableRow key={book.BookId}>
                        <TableCell className="font-medium">
                          {book.Title}
                        </TableCell>
                        <TableCell>{book.Author}</TableCell>
                        <TableCell>{book.ISBN || "-"}</TableCell>
                        <TableCell>{book.Category || "-"}</TableCell>
                        <TableCell>{book.TotalCopies}</TableCell>
                        <TableCell>{book.AvailableCopies}</TableCell>
                        <TableCell>
                          <Badge
                            variant={book.IsActive ? "default" : "secondary"}
                          >
                            {book.IsActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => openDialog(book)}
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleToggleStatus(book.BookId)}
                              >
                                {book.IsActive ? "Deactivate" : "Activate"}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingBook ? "Edit Book" : "Add New Book"}
            </DialogTitle>
            <DialogDescription>
              {editingBook ? "Update book details" : "Enter book information"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label htmlFor="Title">Title *</Label>
                <Input
                  id="Title"
                  name="Title"
                  defaultValue={editingBook?.Title}
                  required
                  maxLength={200}
                />
              </div>
              <div>
                <Label htmlFor="Author">Author *</Label>
                <Input
                  id="Author"
                  name="Author"
                  defaultValue={editingBook?.Author}
                  required
                  maxLength={120}
                />
              </div>
              <div>
                <Label htmlFor="ISBN">ISBN</Label>
                <Input
                  id="ISBN"
                  name="ISBN"
                  defaultValue={editingBook?.ISBN || ""}
                  maxLength={20}
                />
              </div>
              <div>
                <Label htmlFor="Category">Category</Label>
                <Input
                  id="Category"
                  name="Category"
                  defaultValue={editingBook?.Category || ""}
                  maxLength={80}
                />
              </div>
              <div>
                <Label htmlFor="Publisher">Publisher</Label>
                <Input
                  id="Publisher"
                  name="Publisher"
                  defaultValue={editingBook?.Publisher || ""}
                  maxLength={120}
                />
              </div>
              <div>
                <Label htmlFor="PublishedYear">Published Year</Label>
                <Input
                  id="PublishedYear"
                  name="PublishedYear"
                  type="number"
                  min="1000"
                  max="9999"
                  defaultValue={editingBook?.PublishedYear || ""}
                />
              </div>
              <div>
                <Label htmlFor="TotalCopies">Total Copies *</Label>
                <Input
                  id="TotalCopies"
                  name="TotalCopies"
                  type="number"
                  min="0"
                  defaultValue={editingBook?.TotalCopies || 1}
                  required
                />
              </div>
              <div>
                <Label htmlFor="AvailableCopies">Available Copies *</Label>
                <Input
                  id="AvailableCopies"
                  name="AvailableCopies"
                  type="number"
                  min="0"
                  defaultValue={editingBook?.AvailableCopies || 1}
                  required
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
                {isSubmitting ? "Saving..." : editingBook ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
