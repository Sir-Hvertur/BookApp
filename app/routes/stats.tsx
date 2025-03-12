import { useLoaderData, redirect, useNavigate, Link } from "react-router";
import mongoose from "mongoose";
import { sessionStorage } from "~/services/session.server";
import User from "~/models/User";
import ReadingSession from "~/models/ReadingSession";
import Header from "~/components/Header";
import AppButton from "~/components/ui/button";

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

  // Aggregate time spent reading for today
  const dailyDurationAgg = await ReadingSession.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        date: { $gte: startOfDay, $lt: endOfDay },
      },
    },
    { $group: { _id: null, totalDuration: { $sum: "$duration" } } },
  ]);
  const dailyDuration = dailyDurationAgg[0]?.totalDuration || 0;

  // Aggregate time for current month
  const monthlyDurationAgg = await ReadingSession.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        date: { $gte: startOfMonth, $lt: endOfMonth },
      },
    },
    { $group: { _id: null, totalDuration: { $sum: "$duration" } } },
  ]);
  const monthlyDuration = monthlyDurationAgg[0]?.totalDuration || 0;

  // Aggregate time for current year
  const yearlyDurationAgg = await ReadingSession.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        date: { $gte: startOfYear, $lt: endOfYear },
      },
    },
    { $group: { _id: null, totalDuration: { $sum: "$duration" } } },
  ]);
  const yearlyDuration = yearlyDurationAgg[0]?.totalDuration || 0;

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
  const booksFinished = readingProgress.filter(
    (book) => book.pagesRead >= book.pageCount,
  ).length;

  return Response.json({
    daily,
    monthly,
    yearly,
    dailyDuration,
    monthlyDuration,
    yearlyDuration,
    dailyGoal: user.readingGoals?.daily || 0,
    monthlyGoal: user.readingGoals?.monthly || 0,
    yearlyGoal: user.readingGoals?.yearly || 0,
    readingProgress,
    booksFinished,
  });
}

export default function StatsPage() {
  const {
    daily,
    monthly,
    yearly,
    dailyDuration,
    monthlyDuration,
    yearlyDuration,
    dailyGoal,
    monthlyGoal,
    yearlyGoal,
    readingProgress,
    booksFinished,
  } = useLoaderData<{
    daily: number;
    monthly: number;
    yearly: number;
    dailyDuration: number;
    monthlyDuration: number;
    yearlyDuration: number;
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
    booksFinished: number;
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
        {/* Ny Statistik Sektion */}
        <div className="mb-6 bg-white p-4">
          <h3 className="text-lg font-semibold mb-2">
            Overall Reading Statistics
          </h3>
          <p>
            <strong>Books Finished:</strong> {booksFinished}
          </p>
          <p>
            <strong>Time Spent Reading Today:</strong> {dailyDuration} minutes
          </p>
          <p>
            <strong>Time Spent Reading This Month:</strong> {monthlyDuration}{" "}
            minutes
          </p>
          <p>
            <strong>Time Spent Reading This Year:</strong> {yearlyDuration}{" "}
            minutes
          </p>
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
      <footer className="p-4 mb-24 lg:justify-center lg:flex flex justify-center">
        <AppButton onClick={() => navigate("/readinggoals")} className="w-48">
          <span>Reading Goals</span>
        </AppButton>
      </footer>
    </div>
  );
}
