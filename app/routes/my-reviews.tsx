// app/routes/my-reviews.tsx
import { Link, redirect } from "react-router";
import { sessionStorage } from "~/services/session.server";
import Review from "~/models/Review";
import type { ReviewType } from "~/models/Review";
import type { Route } from "./+types/my-reviews";
import type { BookType } from "~/models/Book";
import { ChevronLeft, MoreVertical } from "lucide-react";

// Define a new type that omits the original book field and replaces it with the full BookType.
export type PopulatedReviewType = Omit<ReviewType, "book"> & {
  book: BookType;
};

export async function loader({ request }: Route.LoaderArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const authUserId = session.get("authUserId");
  if (!authUserId) {
    throw redirect("/signin");
  }

  // Fetch all reviews for this user, populating the 'book' field
  const userReviews = await Review.find({ user: authUserId })
    .populate({
      path: "book",
      select: "title coverImage", // select only the necessary fields
    })
    .sort({ createdAt: -1 })
    .lean();

  const reviews = (userReviews as unknown as PopulatedReviewType[]).map(
    (review) => ({
      ...review,
      _id: review._id.toString(),
      book: {
        ...review.book,
        _id: review.book._id.toString(),
      },
    }),
  );

  return { reviews };
}

export default function MyReviewsPage({ loaderData }: Route.ComponentProps) {
  const { reviews } = loaderData;

  return (
    <div className="bg-neutral-50 min-h-screen">
      {/* Header with back navigation */}
      <header className="flex items-center justify-between p-4 border-b bg-white">
        <Link to="/profile" className="text-gray-700 hover:text-gray-900">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-bold">My Reviews</h1>
        {/* Placeholder to maintain layout symmetry */}
        <div className="w-6 h-6" />
      </header>

      <main className="p-4">
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review._id} className="bg-white p-4 rounded shadow">
              <Link to={`/books/${review.book._id}`}>
                <div className="flex items-start">
                  {/* Book cover */}
                  <img
                    src={
                      review.book?.coverImage?.url || "/placeholder-book.png"
                    }
                    alt={review.book?.title || "Book cover"}
                    className="w-14 h-20 object-cover mr-4"
                  />

                  {/* Right side: Title, rating, date, snippet */}
                  <div className="flex-1">
                    {/* Top row: Title and date */}
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="font-semibold text-sm sm:text-base">
                          {review.book?.title}
                        </h2>
                        {/* Star rating */}
                        <div className="flex items-center space-x-1 text-yellow-500 mt-1">
                          {Array.from({ length: 5 }, (_, i) => (
                            <svg
                              key={i}
                              className="w-4 h-4"
                              fill={
                                i < (review.rating || 0)
                                  ? "currentColor"
                                  : "none"
                              }
                              stroke="currentColor"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              viewBox="0 0 24 24"
                            >
                              <path d="M12 17.27l5.18 3.05-1.64-6.07L20 9.24l-6.09-.52L12 3 10.09 8.72 4 9.24l4.46 4.99-1.64 6.07L12 17.27z" />
                            </svg>
                          ))}
                        </div>
                      </div>

                      {/* Date */}
                      <div className="flex flex-col items-end space-y-1">
                        <span className="text-xs text-gray-500">
                          {new Date(review.createdAt).toLocaleDateString(
                            "en-GB",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            },
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Review snippet */}
                    <p className="text-sm text-gray-700 mt-2 line-clamp-3">
                      {review.content}
                    </p>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
