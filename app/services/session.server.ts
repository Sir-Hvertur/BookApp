import { createCookieSessionStorage } from "react-router";

if (process.env.NODE_ENV === "production" && !process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET must be set in production");
}

const sessionSecret =
  process.env.NODE_ENV === "production"
    ? process.env.SESSION_SECRET! // non-null assertion because we've checked above
    : process.env.SESSION_SECRET || "default_secret";

export const sessionStorage = createCookieSessionStorage({
  cookie: {
    name: "_session",
    sameSite: "lax",
    path: "/",
    httpOnly: true,
    secrets: [sessionSecret],
    secure: process.env.NODE_ENV === "production",
  },
});

// you can also export the methods individually for your own usage
export const { getSession, commitSession, destroySession } = sessionStorage;
