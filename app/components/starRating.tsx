// StarRating.tsx
import React from "react";

interface StarRatingProps {
  rating: number; // expected range: 0 to 5
}

export function StarRating({ rating }: StarRatingProps) {
  // Ensure rating is within [0, 5]
  const clamped = Math.max(0, Math.min(5, rating));

  // Calculate the width percentage for the "filled" stars
  const percentage = (clamped / 5) * 100;

  return (
    <div className="relative inline-block text-gray-300">
      {/* Background stars (unfilled) */}
      <span className="text-sm sm:text-base md:text-lg lg:text-xl">★★★★★</span>

      {/* Overlay of filled stars clipped to `percentage` width */}
      <div
        className="absolute top-0 left-0 overflow-hidden whitespace-nowrap"
        style={{ width: `${percentage}%` }}
      >
        <span className="text-sm sm:text-base md:text-lg lg:text-xl text-yellow-500">
          ★★★★★
        </span>
      </div>
    </div>
  );
}
