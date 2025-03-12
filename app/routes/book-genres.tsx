// app/routes/book-genres.tsx
import type { Route } from "./+types/book-genres";
import { useLoaderData, Link, useNavigate, redirect } from "react-router";
import { sessionStorage } from "~/services/session.server";
import Book from "~/models/Book";
import User from "~/models/User";
import { ChevronLeft } from "lucide-react";
import BookCard from "~/components/BookCard";
import Header from "~/components/Header";

export async function loader({ request, params }: Route.LoaderArgs) {
  // 1) Check if user is logged in
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const authUserId = session.get("authUserId");
  if (!authUserId) {
    throw redirect("/signin");
  }

  // Get user data to know which books are saved
  const user = await User.findById(authUserId).lean();
  const savedBookIds = user?.savedBooks?.map((id) => id.toString()) ?? [];

  // 2) Get the genre from params
  const genre = params.id;
  if (!genre) {
    throw new Error("Genre not specified.");
  }

  // 3) Fetch up to 10 books in this genre (random sample)
  const books = await Book.aggregate([
    { $match: { genres: genre } },
    { $sample: { size: 10 } },
  ]);

  // Convert _id to string and attach isSaved
  const transformedBooks = books.map((book) => ({
    ...book,
    _id: book._id.toString(),
    isSaved: savedBookIds.includes(book._id.toString()),
  }));

  return { genre, books: transformedBooks };
}

export default function BookGenres() {
  const navigate = useNavigate();
  const { genre, books } = useLoaderData<typeof loader>();

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Top Bar */}
      <Header title={genre} onBack={() => navigate(-1)} />

      {/* Book List */}
      <main className="p-4 flex-grow mb-16">
        <div className="space-y-4">
          {books.map((book) => (
            <BookCard key={book._id} book={book} showBookmark={false} />
          ))}
        </div>
      </main>
    </div>
  );
}
