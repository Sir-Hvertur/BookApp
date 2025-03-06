import mongoose, { Schema, Types, model, type InferSchemaType } from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new Schema(
  {
    // Basic fields
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },

    // Profile avatar, rating, etc.
    avatarUrl: {
      type: String,
      default: "", // or a default placeholder
    },
    ratingBadge: Number,

    // Book & notes references
    // "myBooks": books the user owns or has created
    myBooks: [{ type: Schema.Types.ObjectId, ref: "Book" }],

    // "savedBooks": books the user saved or wants to read
    savedBooks: [{ type: Schema.Types.ObjectId, ref: "Book" }],

    // "notesAndQuotes": references to a separate Note/Quote model
    notesAndQuotes: [{ type: Schema.Types.ObjectId, ref: "Note" }],

    // "reviews": references to a separate Review model
    reviews: [{ type: Schema.Types.ObjectId, ref: "Review" }],

    // "readingSessions": references to a separate ReadingSession model
    readingSessions: [{ type: Schema.Types.ObjectId, ref: "ReadingSession" }],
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
