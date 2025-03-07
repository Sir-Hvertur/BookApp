// app/routes/profile/saved-books.tsx

import { Link, useLoaderData, Form, redirect } from "react-router";
import { sessionStorage } from "~/services/session.server";
import User from "~/models/User";
import { ChevronLeft } from "lucide-react";
import type { Route } from "./+types/saved-books";
import type { BookType } from "~/models/Book";

export async function loader({ request }: Route.LoaderArgs) {
  // Ensure the user is logged in
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const authUserId = session.get("authUserId");
  if (!authUserId) {
    throw redirect("/signin");
  }

  // Fetch user and populate their savedBooks so we get actual Book documents
  const user = await User.findById(authUserId).populate("savedBooks").lean();

  if (!user) {
    throw redirect("/signin");
  }

  // Transform savedBooks to convert _id to string
  const savedBooks = (user.savedBooks as unknown as BookType[]).map((book) => ({
    ...book,
    _id: book._id.toString(),
  }));

  return { savedBooks };
}

export async function action({ request }: Route.ActionArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const authUserId = session.get("authUserId");
  if (!authUserId) {
    throw redirect("/signin");
  }

  const formData = await request.formData();
  const bookId = formData.get("bookId");
  const _action = formData.get("_action");

  // Toggle or remove saved book
  if (_action === "toggleSave" && bookId) {
    const user = await User.findById(authUserId);
    if (!user) throw new Error("User not found");

    const index = user.savedBooks.findIndex(
      (savedId) => savedId.toString() === bookId,
    );

    if (index >= 0) {
      // Remove the book if already saved
      user.savedBooks.splice(index, 1);
    } else {
      // Add the book if not saved
      user.savedBooks.push(bookId as any);
    }
    await user.save();
  }

  return null; // Optionally, you could redirect back
}

export default function SavedBooksPage({ loaderData }: Route.ComponentProps) {
  const { savedBooks } = loaderData;

  return (
    <div className="flex flex-col min-h-screen bg-neutral-50">
      {/* Top Bar */}
      <header className="flex items-center justify-between p-4 border-b bg-white">
        <Link to="/profile" className="text-gray-700 hover:text-gray-900">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-bold">Saved Books</h1>
        <div className="w-6 h-6" />
      </header>

      <main className="p-4">
        {savedBooks.length === 0 ? (
          <p className="text-center text-gray-500">
            You haven't saved any books yet.
          </p>
        ) : (
          <ul className="space-y-4">
            {savedBooks.map((book) => (
              <li key={book._id}>
                <Link
                  to={`/books/${book._id}`}
                  className="flex items-center space-x-4"
                >
                  <img
                    src={book.coverImage?.url || ""}
                    alt={book.title}
                    className="w-12 h-16 object-cover"
                  />
                  <div>
                    <h3 className="font-medium">{book.title}</h3>
                    <p className="text-sm text-gray-500">
                      by {book.author?.join(", ") || "Unknown Author"}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
