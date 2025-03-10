import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/index.tsx"),
  route("signin", "routes/signin.tsx"),
  route("signup", "routes/signup.tsx"),
  route("profile", "routes/profile.tsx"),
  route("home", "routes/home.tsx"),
  route("books/:id", "routes/book-detail.tsx"),
  route("genres/:id", "routes/book-genres.tsx"),
  route("savedbooks", "routes/saved-books.tsx"),
  route("myreviews", "routes/my-reviews.tsx"),
  route("genres", "routes/genres.tsx"),
  route("stats", "routes/stats.tsx"),
  route("readinggoals", "routes/readinggoals.tsx"),
] satisfies RouteConfig;
