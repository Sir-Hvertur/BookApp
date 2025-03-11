import User from "~/models/User";
import Book from "~/models/Book";
import Review from "~/models/Review";
import booksData from "../../data/books.json";
import ReadingSession from "~/models/ReadingSession";

/**
 * Main function to seed the database
 * (Called once the DB connection is open, for example)
 */
export default async function seedDatabase() {
  const userCount = await User.countDocuments();
  const bookCount = await Book.countDocuments();

  // Hvis der ikke findes brugere eller bøger, seed fra bunden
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

  try {
    await User.collection.drop();
  } catch (error) {
    console.log("User collection could not be dropped:", error);
  }
  try {
    await Book.collection.drop();
  } catch (error) {
    console.log("Book collection could not be dropped:", error);
  }
  try {
    await ReadingSession.collection.drop();
  } catch (error) {
    console.log("ReadingSession collection could not be dropped:", error);
  }
  if (Review.collection) {
    try {
      await Review.collection.drop();
    } catch (error) {
      console.log(
        "Review collection could not be dropped (måske findes den ikke endnu).",
      );
    }
  }
}

// Hjælpefunktion til at hente 'count' tilfældige unikke elementer fra en array
function getRandomUniqueElements<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

async function insertData() {
  // 1. Opret alle medlemmer af The Fellowship (samlet array)
  const fellowshipNames = [
    "Aragorn",
    "Bilbo",
    "Frodo",
    "Legolas",
    "Sam",
    "Merry",
    "Pippin",
    "Gandalf",
    "Gimli",
    "Boromir",
  ];
  const fellowshipUsers = await Promise.all(
    fellowshipNames.map((name) =>
      User.create({
        name,
        email: `${name.toLowerCase()}@gmail.com`,
        password: "123",
        avatarUrl: `/${name}.webp`, // Set image path based on name
      }),
    ),
  );

  // 2. Indsæt bøger fra JSON-filen
  await Book.insertMany(booksData);

  // 3. Hent alle bøger fra databasen
  const allBooks = await Book.find();
  if (allBooks.length < 6) {
    throw new Error("Ikke nok bøger fundet til at gemme og oprette reviews.");
  }

  // 4. For hver bruger: tilføj et tilfældigt antal gemte bøger (3-6)
  for (const user of fellowshipUsers) {
    const savedCount = Math.floor(Math.random() * (6 - 3 + 1)) + 3; // tilfældigt antal mellem 3 og 6
    const randomSavedBooks = getRandomUniqueElements(allBooks, savedCount);
    user.savedBooks = randomSavedBooks.map((book) => book._id);
    await user.save();
  }

  // 5. For hver bruger: opret et tilfældigt antal reviews (4-8) for unikke bøger
  for (const user of fellowshipUsers) {
    const reviewCount = Math.floor(Math.random() * (8 - 4 + 1)) + 4; // tilfældigt antal mellem 4 og 8
    // Vælg tilfældigt 'reviewCount' unikke bøger til reviews for denne bruger
    const randomReviewBooks = getRandomUniqueElements(allBooks, reviewCount);
    for (const book of randomReviewBooks) {
      // Opret review
      const review = await Review.create({
        user: user._id,
        book: book._id,
        rating: Math.floor(Math.random() * 5) + 1, // Random rating mellem 1 og 5
        content: `Dette er et review for "${book.title}" af ${user.name}.`,
        helpfulVotes: [],
        notHelpfulVotes: [],
      });

      // Simulér helpfulVotes: tilføj to andre tilfældige brugere (ikke review-skaberen)
      const otherUsers = fellowshipUsers.filter(
        (u) => u._id.toString() !== user._id.toString(),
      );
      if (otherUsers.length >= 2) {
        const randomHelpers = getRandomUniqueElements(otherUsers, 2);
        review.helpfulVotes.push(...randomHelpers.map((u) => u._id));
      }
      await review.save();

      // Tilføj review _id til brugerens reviews-array
      user.reviews.push(review._id);
      await user.save();
    }
  }
}
