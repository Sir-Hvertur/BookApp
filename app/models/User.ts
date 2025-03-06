import mongoose, { Schema, Types, model, type InferSchemaType } from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    // Basic fields
    name: {
      type: String,
      required: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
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
    // Example: if you have a profile avatar or rating badges
    avatarUrl: String,
    ratingBadge: Number,
    // If you want to track relationships
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    // If you have a reviews collection or sub-document:
    reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: "Review" }],
  },
  {
    timestamps: true,
  },
);

// pre save password hook
userSchema.pre("save", async function (next) {
  const user = this; // this refers to the user document

  // only hash the password if it has been modified (or is new)
  if (!user.isModified("password")) {
    return next(); // continue
  }

  const salt = await bcrypt.genSalt(10); // generate a salt
  user.password = await bcrypt.hash(user.password, salt); // hash the password
  next(); // continueg
});

// Infer TypeScript type for the schema
// `InferSchemaType<typeof userSchema>` generates the type based on the schema definition
export type UserType = InferSchemaType<typeof userSchema> & {
  _id: Types.ObjectId;
};

// Create a Mongoose model for the User schema
// This model provides an interface to interact with the "User" collection in MongoDB
const User = model<UserType>("User", userSchema);

// Export the User model for use in other parts of the application
export default User;
