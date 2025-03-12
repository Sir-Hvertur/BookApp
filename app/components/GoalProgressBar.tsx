// components/GoalProgressBar.tsx
import React from "react";

type GoalProgressBarProps = {
  title: string;
  pagesRead: number;
  goal: number;
  progressColor: string;
};

export default function GoalProgressBar({
  title,
  pagesRead,
  goal,
  progressColor,
}: GoalProgressBarProps) {
  // Hvis goal er 0, så sæt procentdelen til 0
  const percentage = goal > 0 ? Math.min((pagesRead / goal) * 100, 100) : 0;

  return (
    <div className="mb-6 bg-white p-4">
      <p className="text-center font-bold">{title}</p>
      {goal === 0 ? (
        <p className="text-center">You have not set a goal yet!</p>
      ) : (
        <div className="flex justify-between mb-1">
          <span>
            {pagesRead} of {goal} pages
          </span>
          <span>{Math.floor(percentage)}%</span>
        </div>
      )}
      <div className="w-full bg-gray-200 h-3 rounded overflow-hidden">
        <div
          className={`${progressColor} h-3 rounded`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
