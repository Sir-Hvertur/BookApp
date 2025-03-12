// models/ReadingSession.ts
import mongoose, { Schema, model, type InferSchemaType } from "mongoose";

const readingSessionSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    book: { type: Schema.Types.ObjectId, ref: "Book", required: true },
    pagesRead: { type: Number, required: true },
    duration: { type: Number, default: 0 }, // in minutes
    date: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export type ReadingSessionType = InferSchemaType<
  typeof readingSessionSchema
> & {
  _id: mongoose.Types.ObjectId;
};

const ReadingSession = model<ReadingSessionType>(
  "ReadingSession",
  readingSessionSchema,
);
export default ReadingSession;
