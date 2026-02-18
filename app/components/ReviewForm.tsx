// components/ReviewForm.tsx
import { Form as FetcherForm } from "react-router";
import StarRatingSelect from "~/components/starRatingSelect";

interface ReviewFormProps {
  bookId: string;
  currentUserReview?: any;
}

export default function ReviewForm({
  bookId,
  currentUserReview,
}: ReviewFormProps) {
  return (
    <div className="mb-8 bg-white p-4 rounded shadow">
      <h3 className="text-md font-medium mb-2">
        {currentUserReview ? "Edit your review" : "Write a Review"}
      </h3>
      <FetcherForm method="post">
        <input type="hidden" name="bookId" value={bookId} />
        <textarea
          name="content"
          rows={5}
          defaultValue={currentUserReview?.content || ""}
          className="w-full border border-gray-300 rounded p-2 mb-2"
          placeholder="What did you think of this book?"
        />
        <StarRatingSelect initialRating={currentUserReview?.rating || 0} />
        <button
          type="submit"
          name="_action"
          value="postReview"
          className="block w-full bg-[var(--color-primary)] text-white font-medium py-3 rounded-md text-center hover:bg-[var(--color-primary-dark)] transition-colors mb-12 mt-6"
        >
          Submit
        </button>
      </FetcherForm>
    </div>
  );
}
