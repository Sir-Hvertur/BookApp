// db/seedDatabase.ts
import User from "~/models/User";
import Book from "~/models/Book";
import booksData from "../../data/books.json";
/**
 * Main function to seed the database
 * (Called once the DB connection is open, for example)
 */
export default async function seedDatabase() {
  const userCount = await User.countDocuments();
  const bookCount = await Book.countDocuments();

  // If no users or no books, seed from scratch
  if (userCount === 0 || bookCount === 0) {
    console.log("Seeding database... dropping existing collections first.");
    await dropCollections();
    await insertData();
    console.log("Database seeded successfully!");
  } else {
    console.log("Database already has users and books. Skipping seeding.");
  }
}

async function dropCollections() {
  console.log("Dropping collections...");

  // Drop collections

  await User.collection.drop();

  await Book.collection.drop();
}

async function insertData() {
  // 1. Insert some sample users
  // Example user names
  const userNames = ["Aragorn", "Bilbo", "Frodo", "Legolas"];
  const userPromises = userNames.map((name) => {
    // Email is first letter + @gmail.com, password "123"
    return User.create({
      name,
      email: `${name[0].toLowerCase()}@gmail.com`,
      password: "123",
    });
  });
  await Promise.all(userPromises);
  // 2. Insert books from JSON file
  //   // Insert all books at once
  await Book.insertMany(booksData);
}
