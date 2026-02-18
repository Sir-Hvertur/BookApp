// components/starRatingSelect.tsx
import React, { useState } from "react";

interface StarRatingSelectProps {
  initialRating?: number;
}

const StarRatingSelect = ({ initialRating = 0 }: StarRatingSelectProps) => {
  const [rating, setRating] = useState(initialRating);
  const [hover, setHover] = useState(0);

  return (
    <div className="flex items-center space-x-2 mb-2">
      <span className="text-sm">Rating:</span>
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className="text-2xl focus:outline-none"
            onClick={() => setRating(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
          >
            <span
              className={
                (hover || rating) >= star ? "text-yellow-400" : "text-gray-300"
              }
            >
              ★
            </span>
          </button>
        ))}
      </div>
      {/* Hidden input to include the rating value in the form submission */}
      <input type="hidden" name="rating" value={rating} />
    </div>
  );
};

export default StarRatingSelect;
