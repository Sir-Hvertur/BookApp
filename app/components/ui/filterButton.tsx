interface FilterButtonProps {
  onClick: () => void;
  label: string;
  active: boolean;
  className?: string;
}

export default function FilterButton({
  onClick,
  label,
  active,
  className = "",
}: FilterButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        inline-flex items-center justify-center
        px-4 py-0.5
        border-2
        rounded-full
        transition-colors
        ${active ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)]" : "bg-white text-gray-700 border-gray-300"}
        ${className}
      `}
    >
      {label}
    </button>
  );
}
