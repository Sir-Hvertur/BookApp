import mongoose, { Schema, Types, model, type InferSchemaType } from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    // Basic fields
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },

    // Profile avatar, rating, etc.
    avatarUrl: {
      type: String,
      default: "", // or a default placeholder
    },
    ratingBadge: Number,

    // Relationships
    // followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    // following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    // // Book & notes references
    // savedBooks: [{ type: mongoose.Schema.Types.ObjectId, ref: "Book" }],
    // myBooks: [{ type: mongoose.Schema.Types.ObjectId, ref: "Book" }],
    // notesAndQuotes: [{ type: mongoose.Schema.Types.ObjectId, ref: "Note" }],

    // // If you have a Review model
    // reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: "Review" }],
  },
  {
    timestamps: true,
  },
);

// pre-save hook to hash password if modified
userSchema.pre("save", async function (next) {
  const user = this; // this refers to the user document

  // only hash the password if it has been modified (or is new)
  if (!user.isModified("password")) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(user.password, salt);
  next();
});

// Infer TypeScript type
export type UserType = InferSchemaType<typeof userSchema> & {
  _id: Types.ObjectId;
};

const User = model<UserType>("User", userSchema);
export default User;
