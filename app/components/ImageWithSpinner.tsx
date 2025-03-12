import React, { useState, useRef, useEffect } from "react";

function Spinner() {
  return (
    <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-gray-900" />
  );
}

interface ImageWithSpinnerProps {
  src: string;
  alt: string;
  className?: string;
}

export default function ImageWithSpinner({
  src,
  alt,
  className = "",
}: ImageWithSpinnerProps) {
  const [loading, setLoading] = useState(true);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    // If the image is cached and already complete, update the state
    if (imgRef.current && imgRef.current.complete) {
      setLoading(false);
    }
  }, [src]);

  return (
    <div className="relative">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <Spinner />
        </div>
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        className={`${className} transition-opacity duration-300 ${
          loading ? "opacity-0" : "opacity-100"
        }`}
        onLoad={() => setLoading(false)}
        onError={() => setLoading(false)}
      />
    </div>
  );
}
