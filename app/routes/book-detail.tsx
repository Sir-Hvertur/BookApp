import { Form, Link, redirect, useNavigate } from "react-router";
import Book from "~/models/Book";
import { sessionStorage } from "~/services/session.server";
import type { Route } from "./+types/book-detail";
import User from "~/models/User";
import { Bookmark, ChevronLeft } from "lucide-react";

export async function loader({ request, params }: Route.LoaderArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const authUserId = session.get("authUserId");
  if (!authUserId) {
    throw redirect("/signin");
  }

  const { id } = params;
  if (!id) {
    throw new Response("Not Found", { status: 404 });
  }

  const book = await Book.findById(id).lean();
  if (!book) {
    throw new Response("Book not found", { status: 404 });
  }

  // Convert the _id to a string for the transformedBook
  const transformedBook = { ...book, _id: book._id.toString() };

  // Fetch user to see if book is in savedBooks
  const user = await User.findById(authUserId).lean();
  if (!user) {
    throw redirect("/signin");
  }

  // Check if this book is already saved
  const isSaved = user.savedBooks?.some((savedId) => savedId.toString() === id);

  // 1) Find books by the same author (assuming `author` is an array)
  const booksBySameAuthor = await Book.find({
    author: { $in: book.author || [] },
    _id: { $ne: book._id }, // exclude current
  })
    .limit(5)
    .lean();

  const transformedByAuthor = booksBySameAuthor.map((b) => ({
    ...b,
    _id: b._id.toString(),
  }));

  // 2) Find similar books by genre using a randomly selected genre.
  let booksBySameGenre = [];
  if (book.genres && book.genres.length > 0) {
    // Randomly select one genre from the book's genres
    const randomGenre =
      book.genres[Math.floor(Math.random() * book.genres.length)];

    // Fetch up to 5 books from that genre, excluding the current book.
    booksBySameGenre = await Book.aggregate([
      {
        $match: {
          genres: randomGenre,
          _id: { $ne: book._id },
        },
      },
      { $sample: { size: 5 } },
    ]);

    // If there are less than 3 books and there are other genres available,
    // fetch additional books from the remaining genres.
    if (booksBySameGenre.length < 3 && book.genres.length > 1) {
      const remainingGenres = book.genres.filter((g) => g !== randomGenre);
      const alreadyFetchedIds = booksBySameGenre.map((b) => b._id);
      const additionalNeeded = 3 - booksBySameGenre.length;
      const additionalBooks = await Book.aggregate([
        {
          $match: {
            genres: { $in: remainingGenres },
            _id: { $ne: book._id, $nin: alreadyFetchedIds },
          },
        },
        { $sample: { size: additionalNeeded } },
      ]);
      booksBySameGenre = booksBySameGenre.concat(additionalBooks);
    }
  }

  const transformedByGenre = booksBySameGenre.map((b) => ({
    ...b,
    _id: b._id.toString(),
  }));

  return {
    book: transformedBook,
    isSaved,
    booksBySameAuthor: transformedByAuthor,
    booksBySameGenre: transformedByGenre,
  };
}

export default function BookDetailPage({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();
  const { book, isSaved, booksBySameAuthor, booksBySameGenre } = loaderData;

  const {
    _id,
    title,
    author,
    rating,
    pageCount,
    genres,
    coverImage,
    description,
  } = book;

  return (
    <div className="p-4 flex flex-col min-h-screen bg-neutral-50">
      {/* Top bar with arrow (left) and bookmark (right) */}
      <div className="flex items-center justify-between mb-4">
        {/* Arrow to go back */}
        <button
          onClick={() => navigate(-1)}
          className="text-gray-700 hover:text-gray-900"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Bookmark Form */}
        <Form method="post">
          <input type="hidden" name="bookId" value={_id} />
          <button type="submit" name="_action" value="toggleSave">
            <Bookmark
              className="w-6 h-6"
              color={isSaved ? "#ff9900" : "#666"}
              fill={isSaved ? "#ff9900" : "none"}
            />
          </button>
        </Form>
      </div>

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

      {/* Action buttons */}
      <div className="flex justify-center space-x-4 mb-4">
        <button className="border border-gray-300 px-4 py-2 rounded hover:bg-gray-200">
          Reading mode
        </button>
        <button className="border border-gray-300 px-4 py-2 rounded hover:bg-gray-200">
          Join the chat
        </button>
      </div>

      {/* Info Row */}
      <div className="flex items-center justify-center space-x-6 mb-4 text-sm">
        {/* Rating */}
        <div className="flex items-center space-x-1">
          <span className="font-bold">{rating?.toFixed(2) || "N/A"}</span>
          <span className="text-yellow-500">★</span>
        </div>
        {/* Genre */}
        <div className="text-gray-700">{genres?.[0] || "No Genre"}</div>
        {/* Page count */}
        <div className="text-gray-700">{pageCount || 0} pages</div>
      </div>

      {/* Description */}
      <div className="bg-white p-4 rounded shadow flex-grow mb-8">
        <h2 className="text-lg font-medium mb-2">Description</h2>
        <p className="text-sm text-gray-700 whitespace-pre-line">
          {description}
        </p>
      </div>

      {/* Other books by the same author */}
      {booksBySameAuthor && booksBySameAuthor.length > 0 && (
        <div className="mb-8">
          <h2 className="text-md font-medium mb-2">
            Other books by {author?.[0] ?? "this author"}
          </h2>
          <div className="flex space-x-4 overflow-x-auto">
            {booksBySameAuthor.map((b) => (
              <Link
                to={`/books/${b._id}`}
                key={b._id}
                className="min-w-[120px] flex flex-col items-center"
              >
                <img
                  src={b.coverImage?.url ?? ""}
                  alt={b.title}
                  className="w-24 h-36 object-cover mb-1 shadow"
                />
                <p className="text-sm text-center">{b.title}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Similar books by genre */}
      {booksBySameGenre && booksBySameGenre.length > 0 && (
        <div className="mb-14">
          <h2 className="text-md font-medium mb-2">
            Similar books you might like
          </h2>

          <div className="flex space-x-4 overflow-x-auto">
            {booksBySameGenre.map((b) => (
              <Link
                to={`/books/${b._id}`}
                key={b._id}
                className="min-w-[120px] flex flex-col items-center"
              >
                <img
                  src={b.coverImage?.url ?? ""}
                  alt={b.title}
                  className="w-24 h-36 object-cover mb-1 shadow"
                />
                <p className="text-sm text-center">{b.title}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export async function action({ request, params }: Route.ActionArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const authUserId = session.get("authUserId");
  if (!authUserId) {
    throw redirect("/signin");
  }

  const formData = await request.formData();
  const _action = formData.get("_action");
  const bookId = formData.get("bookId");

  if (_action === "toggleSave" && bookId) {
    const user = await User.findById(authUserId);
    if (!user) throw new Error("User not found");

    // Toggle logic
    const index = user.savedBooks.findIndex((id) => id.toString() === bookId);
    if (index >= 0) {
      user.savedBooks.splice(index, 1); // remove from saved
    } else {
      user.savedBooks.push(bookId as any); // add to saved
    }
    await user.save();

    // Redirect back to the same page to see updated state
    return redirect(`/books/${params.id}`);
  }

  return null;
}
