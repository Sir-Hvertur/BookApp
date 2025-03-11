// app/routes/readinggoals.tsx
import { Form, redirect, useLoaderData, useNavigate } from "react-router";
import { sessionStorage } from "~/services/session.server";
import User from "~/models/User";
import Book from "~/models/Book";
import ReadingSession from "~/models/ReadingSession";
import { useState } from "react";
import type { Route } from "./+types/readinggoals";
import Header from "~/components/Header";

export async function loader({ request }: any) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const userId = session.get("authUserId");
  if (!userId) return redirect("/signin");

  // Fetch the user and their goals
  const user = await User.findById(userId).lean();
  if (!user) return redirect("/signin");

  // Use savedBooks instead of all books
  const books = await Book.find({
    _id: { $in: user.savedBooks },
  }).lean();

  return Response.json({
    dailyGoal: user.readingGoals?.daily || 0,
    monthlyGoal: user.readingGoals?.monthly || 0,
    yearlyGoal: user.readingGoals?.yearly || 0,
    books: books.map((b) => ({
      _id: b._id.toString(),
      title: b.title,
    })),
  });
}

export async function action({ request }: Route.ActionArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const userId = session.get("authUserId");
  if (!userId) return redirect("/signin");

  const formData = await request.formData();
  const _action = formData.get("_action");

  // 1) Update Goals
  if (_action === "updateGoals") {
    const dailyGoal = Number(formData.get("dailyGoal") || 0);
    const monthlyGoal = Number(formData.get("monthlyGoal") || 0);
    const yearlyGoal = Number(formData.get("yearlyGoal") || 0);

    await User.findByIdAndUpdate(userId, {
      "readingGoals.daily": dailyGoal,
      "readingGoals.monthly": monthlyGoal,
      "readingGoals.yearly": yearlyGoal,
    });

    return redirect("/readinggoals");
  }

  // 2) Log Pages Read
  if (_action === "logReading") {
    const bookId = formData.get("bookId")?.toString();
    const pagesRead = Number(formData.get("pagesRead") || 0);
    if (!bookId) return redirect("/readinggoals");

    await ReadingSession.create({
      user: userId,
      book: bookId,
      pagesRead,
      date: new Date(),
    });

    return redirect("/readinggoals");
  }

  return null;
}

export default function ReadingGoalsPage() {
  const { dailyGoal, monthlyGoal, yearlyGoal, books } = useLoaderData<{
    dailyGoal: number;
    monthlyGoal: number;
    yearlyGoal: number;
    books: { _id: string; title: string }[];
  }>();

  // Local state for goals (controlled inputs)
  const [dGoal, setDGoal] = useState(dailyGoal);
  const [mGoal, setMGoal] = useState(monthlyGoal);
  const [yGoal, setYGoal] = useState(yearlyGoal);

  // State for selected book for logging pages
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  const navigate = useNavigate();

  return (
    <div className="bg-white min-h-screen">
      <Header title="Reading Goals" onBack={() => navigate(-1)} />
      <main className="p-4">
        {/* Form: Update Goals */}
        <Form method="post" className="mb-8">
          <h2 className="text-lg font-semibold mb-2">Set or Edit Goals</h2>
          <input type="hidden" name="_action" value="updateGoals" />
          <div className="mb-4">
            <label className="block mb-1">Daily Goal (pages)</label>
            <input
              type="number"
              name="dailyGoal"
              value={dGoal || ""}
              onChange={(e) => setDGoal(Number(e.target.value))}
              className="w-full border rounded px-2 py-1"
              placeholder="e.g. 25"
            />
          </div>
          <div className="mb-4">
            <label className="block mb-1">Monthly Goal (pages)</label>
            <input
              type="number"
              name="monthlyGoal"
              value={mGoal || ""}
              onChange={(e) => setMGoal(Number(e.target.value))}
              className="w-full border rounded px-2 py-1"
              placeholder="e.g. 500"
            />
          </div>
          <div className="mb-4">
            <label className="block mb-1">Yearly Goal (pages)</label>
            <input
              type="number"
              name="yearlyGoal"
              value={yGoal || ""}
              onChange={(e) => setYGoal(Number(e.target.value))}
              className="w-full border rounded px-2 py-1"
              placeholder="e.g. 6000"
            />
          </div>
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 transition-colors text-white px-4 py-2 rounded"
          >
            Save Goals
          </button>
        </Form>

        {/* Book Selection for Logging Pages */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-2">Select a Book</h2>
          <div className="grid grid-cols-2 gap-2">
            {books.map((book) => (
              <button
                key={book._id}
                type="button"
                onClick={() => setSelectedBookId(book._id)}
                className={`border rounded px-2 py-1 text-sm text-left w-full transition-colors hover:bg-gray-200 ${
                  selectedBookId === book._id
                    ? "bg-blue-500 text-white"
                    : "bg-white"
                }`}
              >
                {book.title}
              </button>
            ))}
          </div>
        </div>

        {/* Form: Log Pages Read */}
        <Form method="post" className="mb-8">
          <h2 className="text-lg font-semibold mb-2">Log Your Reading</h2>
          <input type="hidden" name="_action" value="logReading" />
          <input type="hidden" name="bookId" value={selectedBookId || ""} />
          <div className="mb-4">
            <label className="block mb-1">Pages Read</label>
            <input
              type="number"
              name="pagesRead"
              className="w-full border rounded px-2 py-1"
              placeholder="e.g. 25"
            />
          </div>
          <button
            type="submit"
            className="bg-green-600 hover:bg-green-700 transition-colors text-white px-4 py-2 rounded"
          >
            Log Reading
          </button>
        </Form>
      </main>
    </div>
  );
}
