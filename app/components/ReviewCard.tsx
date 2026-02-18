import { SquarePen, ThumbsUp, ThumbsDown } from "lucide-react";
import { Form as FetcherForm } from "react-router";

interface ReviewCardProps {
  review: any;
  currentUserId: string;
  onEditToggle: () => void;
}

export default function ReviewCard({
  review,
  currentUserId,
  onEditToggle,
}: ReviewCardProps) {
  return (
    <div className="bg-white p-4 mb-2 rounded shadow relative">
      <div className="flex items-center mb-2">
        <img
          src={review.user?.avatarUrl || "/default-avatar.jpeg"}
          alt={review.user?.name || "User"}
          className="w-8 h-8 rounded-full mr-2"
        />
        <div className="flex-1">
          <p className="font-semibold">{review.user?.name || "Deleted User"}</p>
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
        {review.user?._id === currentUserId && (
          <button
            onClick={onEditToggle}
            className="absolute top-2 right-2 text-gray-500"
          >
            <SquarePen />
          </button>
        )}
      </div>
      {/* You can replace this with your ReadMore component if needed */}
      <p>{review.content}</p>
      <div className="flex items-center space-x-4 text-xs mt-2">
        <FetcherForm method="post">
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
        </FetcherForm>
        <FetcherForm method="post">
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
        </FetcherForm>
      </div>
    </div>
  );
}
