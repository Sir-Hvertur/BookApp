interface BookInfoProps {
  coverImage?: { url: string };
  title: string;
  author?: string[];
}

export default function BookInfo({ coverImage, title, author }: BookInfoProps) {
  return (
    <div className="flex flex-col items-center mb-4">
      <img
        src={coverImage?.url || ""}
        alt={title}
        className="w-40 h-60 object-cover mb-4 shadow"
      />
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="text-sm text-gray-600">
        by {author?.join(", ") || "Unknown Author"}
      </p>
    </div>
  );
}
