import React from "react";

interface AppButtonProps {
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}

export default function AppButton({
  onClick,
  children,
  className = "",
}: AppButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`
        inline-flex items-center justify-center
        px-4 py-2
        border-2 border-[#4F2F2F]
        text-[#4F2F2F]
        rounded-full
        bg-white
        hover:bg-[#4F2F2F]
        hover:text-white
        transition-colors
        ${className}
      `}
    >
      {children}
    </button>
  );
}
