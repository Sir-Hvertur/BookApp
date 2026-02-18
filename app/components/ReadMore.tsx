import React from "react";

interface ReadMoreProps {
  text: string;
  maxChars?: number; // Hard limit, e.g. 20,000
  previewLength?: number; // How many chars to show initially
}

const ReadMore: React.FC<ReadMoreProps> = ({
  text,
  maxChars = 20000,
  previewLength = 300,
}) => {
  // Ensure text does not exceed maxChars
  const safeText = text.slice(0, maxChars);

  // Track whether we're showing the full text or just the preview
  const [expanded, setExpanded] = React.useState(false);

  // If text is longer than previewLength, we need a "Read more" button
  const shouldTruncate = safeText.length > previewLength;

  // Decide what portion of the text to show
  const displayText = expanded ? safeText : safeText.slice(0, previewLength);

  function toggleExpand() {
    setExpanded((prev) => !prev);
  }

  return (
    <p className="text-sm text-gray-700 whitespace-pre-line">
      {displayText}
      {shouldTruncate && !expanded && "..."}
      {shouldTruncate && (
        <button
          onClick={toggleExpand}
          className="text-blue-600 hover:underline ml-1"
        >
          {expanded ? "less" : "more"}
        </button>
      )}
    </p>
  );
};

export default ReadMore;
