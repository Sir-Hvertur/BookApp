import { Form, Link, redirect, useFetcher, useNavigate } from "react-router";
import Book from "~/models/Book";
import { sessionStorage } from "~/services/session.server";
import type { Route } from "./+types/book-detail";
import User from "~/models/User";
import Review from "~/models/Review";
import {
  Bookmark,
  ChevronLeft,
  ThumbsDown,
  ThumbsUp,
  SquarePen,
} from "lucide-react";
import React from "react";
import SimilarBooks from "~/components/SimilarBooks";
import StarRatingSelect from "~/components/starRatingSelect";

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

  // Convert the _id to a string
  const transformedBook = { ...book, _id: book._id.toString() };

  // Fetch user to see if book is in savedBooks
  const user = await User.findById(authUserId).lean();
  if (!user) {
    throw redirect("/signin");
  }

  // Check if this book is already saved
  const isSaved = user.savedBooks?.some((savedId) => savedId.toString() === id);

  // 1) Find books by the same author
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
    const randomGenre =
      book.genres[Math.floor(Math.random() * book.genres.length)];

    booksBySameGenre = await Book.aggregate([
      {
        $match: {
          genres: randomGenre,
          _id: { $ne: book._id },
        },
      },
      { $sample: { size: 5 } },
    ]);

    // If fewer than 3, fetch more from other genres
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

  // 3) Fetch reviews for this book (new)
  const rawReviews = await Review.find({ book: id })
    .populate("user", "name avatarUrl") // get the user's name & avatar
    .sort({ createdAt: -1 }) // newest first
    .lean();

  // Convert _id and user._id to strings
  const reviews = rawReviews.map((r) => ({
    ...r,
    _id: r._id.toString(),
    user: r.user
      ? {
          ...r.user,
          _id: r.user._id.toString(),
        }
      : null,
  }));

  return {
    book: transformedBook,
    isSaved,
    booksBySameAuthor: transformedByAuthor,
    booksBySameGenre: transformedByGenre,
    reviews,
    currentUserId: authUserId,
  };
}

export default function BookDetailPage({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();
  const {
    book,
    isSaved,
    booksBySameAuthor,
    booksBySameGenre,
    reviews = [],
    currentUserId,
  } = loaderData;

  const [similarBooks] = React.useState(booksBySameGenre);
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
  const fetcher = useFetcher();

  // Initialize local reviews state and editing flag
  const [localReviews, setLocalReviews] = React.useState(reviews);
  const [editing, setEditing] = React.useState(() => {
    // If no review exists for the current user, allow writing a review immediately
    return !reviews.find((r) => r.user?._id === currentUserId);
  });

  // Reset reviews and editing state when switching to a different book
  React.useEffect(() => {
    setLocalReviews(reviews);
    const userReview = reviews.find((r) => r.user?._id === currentUserId);
    setEditing(!userReview);
  }, [book._id, reviews, currentUserId]);

  // Update local reviews when a new review is added or an existing one is updated
  React.useEffect(() => {
    if (fetcher.data && fetcher.data.review?._id) {
      setLocalReviews((prev) => {
        const exists = prev.some((r) => r._id === fetcher.data.review._id);
        if (exists) {
          return prev.map((r) =>
            r._id === fetcher.data.review._id ? fetcher.data.review : r,
          );
        } else {
          // Prepend the new review so it appears at the top
          return [fetcher.data.review, ...prev];
        }
      });
      // Hide the form after a successful submission
      setEditing(false);
    }
  }, [fetcher.data]);

  // Identify the current user's review (if any)
  const currentUserReview = localReviews.find(
    (r) => r.user?._id === currentUserId,
  );

  return (
    <div className="p-4 flex flex-col min-h-screen bg-neutral-50">
      {/* Top bar with back arrow and bookmark */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate(-1)}
          className="text-gray-700 hover:text-gray-900"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <fetcher.Form method="post">
          <input type="hidden" name="bookId" value={_id} />
          <button type="submit" name="_action" value="toggleSave">
            <Bookmark
              className="w-6 h-6"
              color={isSaved ? "#ff9900" : "#666"}
              fill={isSaved ? "#ff9900" : "none"}
            />
          </button>
        </fetcher.Form>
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
        <div className="flex items-center space-x-1">
          <span className="font-bold">{rating?.toFixed(2) || "N/A"}</span>
          <span className="text-yellow-500">★</span>
        </div>
        <div className="text-gray-700">{genres?.[0] || "No Genre"}</div>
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
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Similar books by genre */}
      <SimilarBooks books={similarBooks} />

      {/* Reviews Section */}
      <div className="mb-16">
        <h2 className="text-md font-medium mb-2">Reviews</h2>
        {localReviews.length > 0 ? (
          localReviews.map((review: any) => (
            <div
              key={review._id}
              className="bg-white p-4 mb-2 rounded shadow relative"
            >
              <div className="flex items-center mb-2">
                <img
                  src={review.user?.avatarUrl || "/default-avatar.jpeg"}
                  alt={review.user?.name || "User"}
                  className="w-8 h-8 rounded-full mr-2"
                />
                <div className="flex-1">
                  <p className="font-semibold">
                    {review.user?.name || "Deleted User"}
                  </p>
                  <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
                    <div className="flex space-x-1 text-yellow-500">
                      {Array.from({ length: 5 }, (_, i) => (
                        <svg
                          key={i}
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill={i < review.rating ? "currentColor" : "none"}
                          stroke="currentColor"
                          className="w-4 h-4"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 17.27l5.18 3.05-1.64-6.07L20 9.24l-6.09-.52L12 3 10.09 8.72 4 9.24l4.46 4.99-1.64 6.07L12 17.27z"
                          />
                        </svg>
                      ))}
                    </div>
                    <span className="ml-2">
                      {new Date(review.createdAt).toLocaleDateString("en-GB", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </div>
                {/* Absolute positioned edit button for the current user's review */}
                {review.user?._id === currentUserId && (
                  <button
                    onClick={() => setEditing((prev) => !prev)}
                    className="absolute top-2 right-2 text-gray-500"
                  >
                    <SquarePen />
                  </button>
                )}
              </div>
              <div className="text-sm text-gray-700 whitespace-pre-line">
                {review.content}
              </div>
              <div className="flex items-center space-x-4 text-xs mt-2">
                <fetcher.Form method="post">
                  <input type="hidden" name="reviewId" value={review._id} />
                  <button
                    type="submit"
                    name="_action"
                    value="helpful"
                    className="flex items-center space-x-1 whitespace-nowrap"
                  >
                    <ThumbsUp className="w-4 h-4" />
                    <span className="inline-block min-w-[2rem] text-center">
                      {review.helpfulVotes.length || 0}
                    </span>
                  </button>
                </fetcher.Form>
                <fetcher.Form method="post">
                  <input type="hidden" name="reviewId" value={review._id} />
                  <button
                    type="submit"
                    name="_action"
                    value="notHelpful"
                    className="flex items-center space-x-1 whitespace-nowrap"
                  >
                    <ThumbsDown className="w-4 h-4" />
                    <span className="inline-block min-w-[2rem] text-center">
                      {review.notHelpfulVotes.length || 0}
                    </span>
                  </button>
                </fetcher.Form>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-600">No reviews yet.</p>
        )}
      </div>

      {/* Write / Edit Review Section */}
      {(!currentUserReview || editing) && (
        <div className="mb-8 bg-white p-4 rounded shadow">
          <h3 className="text-md font-medium mb-2">
            {currentUserReview ? "Edit your review" : "Write a Review"}
          </h3>
          <fetcher.Form
            method="post"
            onSubmit={(e) => {
              const form = e.currentTarget;
              const content = form.content.value.trim();
              const rating = Number(form.rating.value);
              if (!content || rating < 1) {
                e.preventDefault();
                alert("Please write a review and select a star rating first!");
              }
            }}
          >
            <input type="hidden" name="bookId" value={_id} />
            <textarea
              name="content"
              rows={3}
              defaultValue={currentUserReview?.content || ""}
              className="w-full border border-gray-300 rounded p-2 mb-2"
              placeholder="What did you think of this book?"
            />
            <StarRatingSelect />
            <button
              type="submit"
              name="_action"
              value="postReview"
              className="block w-full bg-[var(--color-primary)] text-white font-medium py-3 rounded-md text-center hover:bg-[var(--color-primary-dark)] transition-colors mb-12 mt-6"
            >
              Submit
            </button>
          </fetcher.Form>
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
  if (!authUserId) throw redirect("/signin");

  const formData = await request.formData();
  const _action = formData.get("_action");
  const bookId = formData.get("bookId");

  if (_action === "postReview" && bookId) {
    const content = formData.get("content")?.toString() || "";
    const rating = Number(formData.get("rating")) || 0;

    // Check for missing content or rating before submitting review
    if (!content || rating < 1) {
      return new Response(
        JSON.stringify({
          error:
            "Please write a review and select a star rating before submitting.",
        }),
        { status: 400 },
      );
    }

    // Check if the user already wrote a review for this book.
    let review = await Review.findOne({ user: authUserId, book: bookId });

    if (review) {
      // Update the existing review.
      review.content = content;
      review.rating = rating;
      await review.save();
    } else {
      // Create a new review.
      review = new Review({
        user: authUserId,
        book: bookId,
        rating,
        content,
      });
      await review.save();
    }

    // Optionally update the user's reviews array if needed.
    const user = await User.findById(authUserId);
    if (user && !user.reviews.includes(review._id)) {
      user.reviews.push(review._id);
      await user.save();
    }

    // Re-fetch the updated review and populate the user field
    const updatedReview = await Review.findById(review._id)
      .populate("user", "name avatarUrl")
      .lean({ virtuals: true });

    return new Response(JSON.stringify({ review: updatedReview }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (_action === "helpful" || _action === "notHelpful") {
    const reviewId = formData.get("reviewId")?.toString();
    if (!reviewId) return null;

    const review = await Review.findById(reviewId);
    if (!review) return null;

    // Remove user from the opposite vote array first
    if (_action === "helpful") {
      review.notHelpfulVotes = review.notHelpfulVotes.filter(
        (id) => id.toString() !== authUserId,
      );
      // Toggle user in helpfulVotes
      if (review.helpfulVotes.some((id) => id.toString() === authUserId)) {
        // user already voted helpful => remove
        review.helpfulVotes = review.helpfulVotes.filter(
          (id) => id.toString() !== authUserId,
        );
      } else {
        // user has not voted => add
        review.helpfulVotes.push(authUserId);
      }
    } else {
      // notHelpful
      review.helpfulVotes = review.helpfulVotes.filter(
        (id) => id.toString() !== authUserId,
      );
      // Toggle user in notHelpfulVotes
      if (review.notHelpfulVotes.some((id) => id.toString() === authUserId)) {
        // user already voted notHelpful => remove
        review.notHelpfulVotes = review.notHelpfulVotes.filter(
          (id) => id.toString() !== authUserId,
        );
      } else {
        review.notHelpfulVotes.push(authUserId);
      }
    }

    await review.save();

    // Re-fetch the updated review (with user + virtual fields)
    const updated = await Review.findById(reviewId)
      .populate("user", "name avatarUrl")
      .lean({ virtuals: true });

    // Return JSON so the client can update in place
    return new Response(JSON.stringify({ review: updated }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  // For "toggleSave", "postReview", etc. you can still do normal logic
  // ...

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
