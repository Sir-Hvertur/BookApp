// models/Review.ts
import mongoose, { Schema, model, type InferSchemaType } from "mongoose";

const reviewSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    book: { type: Schema.Types.ObjectId, ref: "Book", required: true },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    content: { type: String, required: true },

    // Instead of just helpfulCount, store arrays of user IDs
    helpfulVotes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    notHelpfulVotes: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
  },
);

reviewSchema.index({ user: 1, book: 1 }, { unique: true });

// Virtual getters for counts
reviewSchema.virtual("helpfulCount").get(function () {
  return this.helpfulVotes.length;
});
reviewSchema.virtual("notHelpfulCount").get(function () {
  return this.notHelpfulVotes.length;
});

export type ReviewType = InferSchemaType<typeof reviewSchema> & {
  _id: mongoose.Types.ObjectId;
};

const Review = model<ReviewType>("Review", reviewSchema);
export default Review;
