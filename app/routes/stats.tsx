import { useLoaderData, redirect } from "react-router";
import React from "react";
import mongoose from "mongoose";
import { sessionStorage } from "~/services/session.server";
import User from "~/models/User";
import ReadingSession from "~/models/ReadingSession";

export async function loader({ request }: { request: Request }) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const userId = session.get("authUserId");
  if (!userId) {
    return redirect("/signin");
  }

  // Get the user (to retrieve their reading goals)
  const user = await User.findById(userId).lean();
  if (!user) {
    return redirect("/signin");
  }

  // Set up date boundaries for daily, monthly, and yearly aggregates.
  const now = new Date();

  // Daily boundaries
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(startOfDay);
  endOfDay.setDate(endOfDay.getDate() + 1);

  // Monthly boundaries
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  // Yearly boundaries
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
    {
      $group: {
        _id: null,
        totalPages: { $sum: "$pagesRead" },
      },
    },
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
    {
      $group: {
        _id: null,
        totalPages: { $sum: "$pagesRead" },
      },
    },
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
    {
      $group: {
        _id: null,
        totalPages: { $sum: "$pagesRead" },
      },
    },
  ]);
  const yearly = yearlyAgg[0]?.totalPages || 0;

  return Response.json({
    daily,
    monthly,
    yearly,
    dailyGoal: user.readingGoals?.daily || 0,
    monthlyGoal: user.readingGoals?.monthly || 0,
    yearlyGoal: user.readingGoals?.yearly || 0,
  });
}

export default function StatsPage() {
  const { daily, monthly, yearly, dailyGoal, monthlyGoal, yearlyGoal } =
    useLoaderData<{
      daily: number;
      monthly: number;
      yearly: number;
      dailyGoal: number;
      monthlyGoal: number;
      yearlyGoal: number;
    }>();

  // Calculate percentage progress for each goal, capped at 100%
  const dailyPct = dailyGoal > 0 ? Math.min((daily / dailyGoal) * 100, 100) : 0;
  const monthlyPct =
    monthlyGoal > 0 ? Math.min((monthly / monthlyGoal) * 100, 100) : 0;
  const yearlyPct =
    yearlyGoal > 0 ? Math.min((yearly / yearlyGoal) * 100, 100) : 0;

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Your Reading Stats</h2>

      {/* Daily Stats */}
      <div className="mb-6">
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

      {/* Monthly Stats */}
      <div className="mb-6">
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

      {/* Yearly Stats */}
      <div className="mb-6">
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

      {/* Optionally, you can add charts or further reading timeline details here */}
    </div>
  );
}
