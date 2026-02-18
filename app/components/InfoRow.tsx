interface InfoRowProps {
  rating?: number;
  genre?: string;
  pageCount?: number;
}

export default function InfoRow({ rating, genre, pageCount }: InfoRowProps) {
  return (
    <div className="flex items-center justify-center space-x-6 mb-4 text-sm">
      <div className="flex items-center space-x-1">
        <span className="font-bold">{rating?.toFixed(2) || "N/A"}</span>
        <span className="text-yellow-500">★</span>
      </div>
      <div className="text-gray-700">{genre || "No Genre"}</div>
      <div className="text-gray-700">{pageCount || 0} pages</div>
    </div>
  );
}
