import { Form } from "react-router";
import { Search } from "lucide-react";

interface SearchBarProps {
  query?: string;
}

export default function SearchBar({ query = "" }: SearchBarProps) {
  return (
    <Form method="get" className="w-full relative">
      <input
        type="text"
        name="q"
        defaultValue={query}
        placeholder="Search..."
        className="w-full pl-8 pr-10 py-2 rounded-full border-2 text-[#4F2F2F] placeholder-[#b3b3b3] focus:outline-none"
      />
      <button
        type="submit"
        className="absolute right-3 top-1/2 -translate-y-1/2"
      >
        <Search className="w-5 h-5" />
      </button>
    </Form>
  );
}
