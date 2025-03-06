// app/routes/books.$bookId.tsx
import { redirect } from "react-router";
import Book from "~/models/Book";
import type { BookType } from "~/models/Book";
import { sessionStorage } from "~/services/session.server";
import ObjectId from "mongoose";
import type { Route } from "./+types/book-detail";

export async function loader({ request, params }: Route.LoaderArgs) {
  // Check if user is logged in
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const authUserId = session.get("authUserId");
  if (!authUserId) {
    throw redirect("/signin");
  }

  // Use params.id instead of params.bookId
  const { id } = params;
  if (!id) {
    throw new Response("Not Found", { status: 404 });
  }

  // Fetch book from DB using the correct id
  const book = await Book.findById(id).lean();
  if (!book) {
    throw new Response("Book not found", { status: 404 });
  }

  return { book };
}

export default function BookDetailPage({ loaderData }: Route.ComponentProps) {
  const { book } = loaderData;

  // Destructure some fields for convenience
  const { title, author, rating, pageCount, genres, coverImage, description } =
    book;

  return (
    <div className="p-4 flex flex-col min-h-screen bg-neutral-50">
      {/* Cover & Title */}
      <div className="flex flex-col items-center mb-4">
        <img
          src={coverImage?.url || ""}
          alt={title}
          className="w-40 h-60 object-cover mb-4 shadow"
        />
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="text-sm text-gray-600">
          by {author?.join(", ") || "Unknown Author"}
        </p>
      </div>

      {/* Buttons */}
      <div className="flex justify-center space-x-4 mb-4">
        <button className="border border-gray-300 px-4 py-2 rounded hover:bg-gray-200">
          Reading mode
        </button>
        <button className="border border-gray-300 px-4 py-2 rounded hover:bg-gray-200">
          Join the chat
        </button>
      </div>

      {/* Info Row: rating, genre, pages */}
      <div className="flex items-center justify-center space-x-6 mb-4 text-sm">
        {/* Rating */}
        <div className="flex items-center space-x-1">
          {/* You can use an icon for star if you like */}
          <span className="font-bold">{rating?.toFixed(1) || "N/A"}</span>
        </div>
        {/* Genre (just show first or all) */}
        <div className="text-gray-700">{genres?.[0] || "No Genre"}</div>
        {/* Page count */}
        <div className="text-gray-700">{pageCount || 0} pages</div>
      </div>

      {/* Description */}
      <div className="bg-white p-4 rounded shadow flex-grow">
        <h2 className="text-lg font-medium mb-2">Description</h2>
        <p className="text-sm text-gray-700 whitespace-pre-line">
          {description}
        </p>
      </div>
    </div>
  );
}
