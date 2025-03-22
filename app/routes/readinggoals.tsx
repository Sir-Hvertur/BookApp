// app/routes/readinggoals.tsx
import { Form, redirect, useLoaderData, useNavigate } from "react-router";
import { sessionStorage } from "~/services/session.server";
import User from "~/models/User";
import Book from "~/models/Book";
import ReadingSession from "~/models/ReadingSession";
import React, { useState } from "react";
import type { Route } from "./+types/readinggoals";
import Header from "~/components/Header";
import AppButton from "~/components/ui/button";
import mongoose from "mongoose";

export async function loader({ request }: any) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const userId = session.get("authUserId");
  if (!userId) return redirect("/signin");

  // Fetch the user and their goals
  const user = await User.findById(userId).lean();
  if (!user) return redirect("/signin");

  // Use savedBooks instead of all books – henter også pageCount
  const books = await Book.find({
    _id: { $in: user.savedBooks },
  }).lean();

  // For each book, udregn antallet af sider, der allerede er logget
  const booksWithLoggedPages = await Promise.all(
    books.map(async (b) => {
      const agg = await ReadingSession.aggregate([
        {
          $match: {
            user: new mongoose.Types.ObjectId(userId),
            book: new mongoose.Types.ObjectId(b._id),
          },
        },
        { $group: { _id: null, totalPages: { $sum: "$pagesRead" } } },
      ]);
      const loggedPages = agg[0]?.totalPages || 0;
      return {
        _id: b._id.toString(),
        title: b.title,
        pageCount: b.pageCount,
        loggedPages,
      };
    }),
  );

  return Response.json({
    dailyGoal: user.readingGoals?.daily || 0,
    monthlyGoal: user.readingGoals?.monthly || 0,
    yearlyGoal: user.readingGoals?.yearly || 0,
    books: booksWithLoggedPages,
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
    const duration = Number(formData.get("duration") || 0);
    if (!bookId) return redirect("/readinggoals");

    // Valider, at duration er større end 0
    if (isNaN(duration) || duration <= 0) {
      return redirect("/readinggoals?error=InvalidDuration");
    }

    // Hent bogen for at få dens totale sideantal
    const book = await Book.findById(bookId);
    if (!book) {
      return redirect("/readinggoals?error=BookNotFound");
    }

    // Udregn antallet af sider, der allerede er logget for denne bog for brugeren
    const agg = await ReadingSession.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          book: new mongoose.Types.ObjectId(bookId),
        },
      },
      {
        $group: { _id: null, totalPages: { $sum: "$pagesRead" } },
      },
    ]);
    const loggedPages = agg[0]?.totalPages || 0;
    const remainingPages = (book.pageCount ?? 0) - loggedPages;

    // Hvis de nye sider overstiger de resterende sider, afvis logningen
    if (pagesRead > remainingPages) {
      return redirect(
        `/readinggoals?error=ExceedsPageCount&maxPages=${remainingPages}`,
      );
    }

    await ReadingSession.create({
      user: userId,
      book: bookId,
      pagesRead,
      duration,
      date: new Date(),
    });

    return redirect("/readinggoals");
  }

  return null;
}

// ... øverst i filen (i komponenten ReadingGoalsPage)
export default function ReadingGoalsPage() {
  const { dailyGoal, monthlyGoal, yearlyGoal, books } = useLoaderData<{
    dailyGoal: number;
    monthlyGoal: number;
    yearlyGoal: number;
    books: {
      _id: string;
      title: string;
      pageCount: number;
      loggedPages: number;
    }[];
  }>();

  // Local state for goals (controlled inputs)
  const [dGoal, setDGoal] = useState(dailyGoal);
  const [mGoal, setMGoal] = useState(monthlyGoal);
  const [yGoal, setYGoal] = useState(yearlyGoal);

  // State for selected book for logging pages
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  const navigate = useNavigate();

  // State to show a short notification after clicking a button
  const [notification, setNotification] = React.useState("");

  // Helper to show a message for 2 seconds
  function showNotification(msg: string) {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3000);
  }

  // Click handler for saving goals
  function handleSaveGoalsClick() {
    // ...some logic to save goals...
    showNotification("Goals saved!");
  }

  // Click handler for logging reading – nu med ekstra validering:
  function handleLogReadingClick() {
    if (!selectedBookId) {
      showNotification("Please select a book!");
      return;
    }

    const pagesReadInput = document.querySelector(
      'input[name="pagesRead"]',
    ) as HTMLInputElement;
    const durationInput = document.querySelector(
      'input[name="duration"]',
    ) as HTMLInputElement;

    if (!pagesReadInput.value) {
      showNotification("Please type a number for pages read!");
      return;
    }
    if (!durationInput.value) {
      showNotification("Please type a number for minutes spent reading!");
      return;
    }

    const pagesRead = Number(pagesReadInput.value);
    const duration = Number(durationInput.value);

    if (isNaN(pagesRead) || pagesRead <= 0) {
      showNotification("Please enter a valid number for pages read!");
      return;
    }
    if (isNaN(duration) || duration <= 0) {
      showNotification("Please enter a valid duration (in minutes)!");
      return;
    }

    const selectedBook = books.find((book) => book._id === selectedBookId);
    if (!selectedBook) {
      showNotification("Selected book not found!");
      return;
    }

    // Beregn hvor mange sider, der kan logges
    const remainingPages = selectedBook.pageCount - selectedBook.loggedPages;
    if (pagesRead > remainingPages) {
      showNotification(
        `You can only log up to ${remainingPages} pages for this book!`,
      );
      return;
    }

    showNotification("Reading logged!");
  }

  return (
    <div className="bg-neutral-50 min-h-screen flex flex-col">
      <Header title="Reading Goals" onBack={() => navigate(-1)} />
      <main className="p-8 ">
        {/* Form: Update Goals */}
        <Form method="post" className="mb-6 bg-white">
          <h2 className="text-lg font-semibold mb-2">Set or Edit Goals</h2>
          <input type="hidden" name="_action" value="updateGoals" />
          <div className="mb-4">
            <label className="block mb-1">Daily Goal (pages)</label>
            <input
              type="number"
              name="dailyGoal"
              value={dGoal || ""}
              onChange={(e) => setDGoal(Number(e.target.value))}
              className="w-1/2 border rounded px-2 py-1"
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
              className="w-1/2 full border rounded px-2 py-1"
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
              className="w-1/2 border rounded px-2 py-1"
              placeholder="e.g. 6000"
            />
          </div>
          <AppButton onClick={handleSaveGoalsClick}>Save Goals</AppButton>
        </Form>

        {/* Book Selection for Logging Pages */}
        <div className="mb-6 bg-white">
          <h2 className="text-lg font-semibold mb-2">Select a Book</h2>
          <div className="grid grid-cols-2 gap-2">
            {books.map((book) => (
              <button
                key={book._id}
                type="button"
                onClick={() => setSelectedBookId(book._id)}
                className={`border rounded px-2 py-1 text-sm mb-4 text-left w-full transition-colors hover:bg-gray-200 ${
                  selectedBookId === book._id
                    ? "bg-[var(--color-primary)] text-white"
                    : "bg-white"
                }`}
              >
                {book.title}
              </button>
            ))}
          </div>
        </div>

        {/* Form: Log Pages Read */}
        <Form method="post" className="mb-6 bg-white">
          <h2 className="text-lg font-semibold mb-6">Log Your Reading</h2>
          <input type="hidden" name="_action" value="logReading" />
          <input type="hidden" name="bookId" value={selectedBookId || ""} />
          <div className="mb-4">
            <label className="block mb-1">Pages Read</label>
            <input
              type="number"
              name="pagesRead"
              className="w-1/2 border rounded px-2 py-1"
              placeholder="e.g. 25"
            />
          </div>
          <div className="mb-4">
            <label className="block mb-1">Time Spent Reading (minutes)</label>
            <input
              type="number"
              name="duration"
              className="w-1/2 border rounded px-2 py-1"
              placeholder="e.g. 30"
            />
          </div>
          <AppButton onClick={handleLogReadingClick}>Log Reading</AppButton>
        </Form>
      </main>

      {/* Notification */}
      {notification && (
        <div
          className="
            absolute
            bottom-20
            right-4
            border-2 border-[var(--color-primary)]
            bg-white
            text-black
            px-4
            py-2
            rounded-xl
            shadow-md
          "
        >
          {notification}
        </div>
      )}
    </div>
  );
}
