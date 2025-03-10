import mongoose, { Schema, Types, model, type InferSchemaType } from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new Schema(
  {
    // Basic fields
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    avatarUrl: { type: String, default: "" },
    ratingBadge: Number,
    myBooks: [{ type: Schema.Types.ObjectId, ref: "Book" }],
    savedBooks: [{ type: Schema.Types.ObjectId, ref: "Book" }],
    notesAndQuotes: [{ type: Schema.Types.ObjectId, ref: "Note" }],
    reviews: [{ type: Schema.Types.ObjectId, ref: "Review" }],
    readingSessions: [{ type: Schema.Types.ObjectId, ref: "ReadingSession" }],
    // New: Reading Goals
    readingGoals: {
      daily: { type: Number, default: 0 },
      monthly: { type: Number, default: 0 },
      yearly: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  },
);

// Pre-save hook to hash password if modified
userSchema.pre("save", async function (next) {
  const user = this;
  if (!user.isModified("password")) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(user.password, salt);
  next();
});

// Infer TypeScript type from schema
export type UserType = InferSchemaType<typeof userSchema> & {
  _id: mongoose.Types.ObjectId;
};

const User = model<UserType>("User", userSchema);
export default User;
