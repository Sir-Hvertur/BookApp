import React from "react";
import { ChevronLeft } from "lucide-react"; // adjust your import as needed

interface HeaderProps {
  title: string;
  /** Callback for when the back button is clicked */
  onBack?: () => void;
  /** Optional custom left-side element */
  leftContent?: React.ReactNode;
  /** Optional custom right-side element (e.g. edit/save buttons) */
  rightContent?: React.ReactNode;
  /** Additional classes for styling */
  className?: string;
}

const Header: React.FC<HeaderProps> = ({
  title,
  onBack,
  leftContent,
  rightContent,
  className = "",
}) => {
  return (
    <header className={`relative p-4 h-16 bg-white shadow ${className}`}>
      {/* Left content with added spacing */}
      <div className="absolute inset-y-0 left-4 flex items-center">
        {onBack ? (
          <button
            onClick={onBack}
            className="text-gray-700 hover:text-gray-900"
          >
            {leftContent || <ChevronLeft className="w-6 h-6" />}
          </button>
        ) : (
          leftContent || <div className="w-6 h-6" />
        )}
      </div>

      {/* Center title */}
      <div className="flex justify-center h-full">
        <h1 className="text-xl font-bold text-center">{title}</h1>
      </div>

      {/* Right content with added spacing */}
      <div className="absolute inset-y-0 right-4 flex items-center">
        {rightContent || <div className="w-6 h-6" />}
      </div>
    </header>
  );
};

export default Header;
