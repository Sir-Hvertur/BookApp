import mongoose, { Schema, Types, model, type InferSchemaType } from "mongoose";

const bookSchema = new Schema(
  {
    title: { type: String, required: true },
    author: [{ type: String }],
    description: String,
    releaseYear: Number,
    slug: { type: String, unique: true },
    pageCount: Number,
    rating: Number,
    ratingsCount: Number,
    tags: [String],
    moods: [String],
    genres: [String],
    coverImage: {
      url: String,
      width: Number,
      height: Number,
    },
    // Add any references if needed, e.g. owners, reviews, notes, etc.
  },
  { timestamps: true },
);

export type BookType = InferSchemaType<typeof bookSchema> & {
  _id: mongoose.Types.ObjectId;
};

const Book = model<BookType>("Book", bookSchema);
export default Book;
