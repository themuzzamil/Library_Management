import { getBooks } from "@/app/actions/books";
import { BooksClient } from "./books-client";

export const dynamic = "force-dynamic";

export default async function BooksPage() {
  const books = await getBooks();

  return <BooksClient initialBooks={books} />;
}
