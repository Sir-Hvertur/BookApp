import { useLoaderData, redirect, useNavigate, Link } from "react-router";
import React from "react";
import mongoose from "mongoose";
import { sessionStorage } from "~/services/session.server";
import User from "~/models/User";
import ReadingSession from "~/models/ReadingSession";
import Header from "~/components/Header";

export async function loader({ request }: { request: Request }) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const userId = session.get("authUserId");
  if (!userId) return redirect("/signin");

  // Get the user and populate savedBooks
  const user = await User.findById(userId).populate("savedBooks").lean();
  if (!user) return redirect("/signin");

  // Set up date boundaries for daily, monthly, and yearly aggregates.
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(startOfDay);
  endOfDay.setDate(endOfDay.getDate() + 1);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const endOfYear = new Date(now.getFullYear() + 1, 0, 1);

  // Aggregate pages read for today
  const dailyAgg = await ReadingSession.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        date: { $gte: startOfDay, $lt: endOfDay },
      },
    },
    { $group: { _id: null, totalPages: { $sum: "$pagesRead" } } },
  ]);
  const daily = dailyAgg[0]?.totalPages || 0;

  // Aggregate pages read for current month
  const monthlyAgg = await ReadingSession.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        date: { $gte: startOfMonth, $lt: endOfMonth },
      },
    },
    { $group: { _id: null, totalPages: { $sum: "$pagesRead" } } },
  ]);
  const monthly = monthlyAgg[0]?.totalPages || 0;

  // Aggregate pages read for current year
  const yearlyAgg = await ReadingSession.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        date: { $gte: startOfYear, $lt: endOfYear },
      },
    },
    { $group: { _id: null, totalPages: { $sum: "$pagesRead" } } },
  ]);
  const yearly = yearlyAgg[0]?.totalPages || 0;

  // Compute reading progress for each book in user.savedBooks
  const savedBooks = user.savedBooks || [];
  const readingProgress = await Promise.all(
    savedBooks.map(async (book: any) => {
      const agg = await ReadingSession.aggregate([
        {
          $match: {
            user: new mongoose.Types.ObjectId(userId),
            book: new mongoose.Types.ObjectId(book._id),
          },
        },
        { $group: { _id: null, totalPages: { $sum: "$pagesRead" } } },
      ]);
      const pagesRead = agg[0]?.totalPages || 0;
      const progressPct =
        book.pageCount > 0
          ? Math.min((pagesRead / book.pageCount) * 100, 100)
          : 0;
      return {
        _id: book._id.toString(),
        title: book.title,
        coverImage: book.coverImage?.url || "",
        pageCount: book.pageCount,
        pagesRead,
        progressPct,
      };
    }),
  );

  return Response.json({
    daily,
    monthly,
    yearly,
    dailyGoal: user.readingGoals?.daily || 0,
    monthlyGoal: user.readingGoals?.monthly || 0,
    yearlyGoal: user.readingGoals?.yearly || 0,
    readingProgress,
  });
}

export default function StatsPage() {
  const {
    daily,
    monthly,
    yearly,
    dailyGoal,
    monthlyGoal,
    yearlyGoal,
    readingProgress,
  } = useLoaderData<{
    daily: number;
    monthly: number;
    yearly: number;
    dailyGoal: number;
    monthlyGoal: number;
    yearlyGoal: number;
    readingProgress: {
      _id: string;
      title: string;
      coverImage: string;
      pageCount: number;
      pagesRead: number;
      progressPct: number;
    }[];
  }>();

  const dailyPct = dailyGoal > 0 ? Math.min((daily / dailyGoal) * 100, 100) : 0;
  const monthlyPct =
    monthlyGoal > 0 ? Math.min((monthly / monthlyGoal) * 100, 100) : 0;
  const yearlyPct =
    yearlyGoal > 0 ? Math.min((yearly / yearlyGoal) * 100, 100) : 0;

  const navigate = useNavigate();

  return (
    <div className="bg-neutral-50 min-h-screen flex flex-col">
      <Header title="Your Reading Stats" onBack={() => navigate(-1)} />

      {/* Main content */}
      <main className="p-4 flex-grow">
        <div className="mb-6 bg-white">
          <div className="flex justify-between mb-1">
            <span>
              {daily} of {dailyGoal} pages
            </span>
            <span>{Math.floor(dailyPct)}%</span>
          </div>
          <div className="w-full bg-gray-200 h-3 rounded overflow-hidden">
            <div
              className="bg-blue-600 h-3 rounded"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
        </div>

        <div className="mb-6 bg-white">
          <div className="flex justify-between mb-1">
            <span>
              {monthly} of {monthlyGoal} pages
            </span>
            <span>{Math.floor(monthlyPct)}%</span>
          </div>
          <div className="w-full bg-gray-200 h-3 rounded overflow-hidden">
            <div
              className="bg-green-600 h-3 rounded"
              style={{ width: `${monthlyPct}%` }}
            />
          </div>
        </div>

        <div className="mb-6 bg-white">
          <div className="flex justify-between mb-1">
            <span>
              {yearly} of {yearlyGoal} pages
            </span>
            <span>{Math.floor(yearlyPct)}%</span>
          </div>
          <div className="w-full bg-gray-200 h-3 rounded overflow-hidden">
            <div
              className="bg-red-600 h-3 rounded"
              style={{ width: `${yearlyPct}%` }}
            />
          </div>
        </div>

        {/* Currently Reading Section */}
        <h3 className="text-lg font-semibold mt-8 mb-2">Currently Reading</h3>
        {readingProgress.length ? (
          <div className="space-y-4">
            {readingProgress.map((book) => (
              <Link key={book._id} to={`/books/${book._id}`} className="block">
                <div className="flex items-center space-x-4 bg-white">
                  <img
                    src={book.coverImage}
                    alt={book.title}
                    className="w-16 h-24 object-cover rounded shadow"
                  />
                  <div className="flex-1">
                    <p className="font-semibold">{book.title}</p>
                    <div className="w-full bg-gray-200 h-2 rounded overflow-hidden">
                      <div
                        className="bg-purple-600 h-2 rounded"
                        style={{ width: `${book.progressPct}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {book.pagesRead} of {book.pageCount} pages
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p>No books are currently being tracked.</p>
        )}
      </main>

      {/* Footer with bottom button */}
      <footer className="p-4 mb-24 lg:justify-center lg:flex">
        <button
          onClick={() => navigate("/readinggoals")}
          className=" lg:w-48 w-full flex items-center justify-center space-x-2 bg-[var(--color-primary)] text-white py-3 rounded-md hover:bg-[var(--color-primary-dark)] transition-colors"
        >
          <span>Adjust Reading Goals</span>
        </button>
      </footer>
    </div>
  );
}
