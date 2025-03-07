import React from "react";
import { Link, useLocation } from "react-router";
// Import icons from lucide-react
import { Home, BookOpen, BarChart2, User } from "lucide-react";

export default function BottomNav() {
  const location = useLocation();

  // Define your nav items: label, icon, and route
  const navItems = [
    { label: "Home", icon: Home, to: "/home" },
    { label: "Genres", icon: BookOpen, to: "/genres" },
    { label: "Stats", icon: BarChart2, to: "/stats" },
    { label: "Profile", icon: User, to: "/profile" },
  ];

  return (
    <nav className="fixed bottom-0 w-full bg-white border-t border-gray-200 z-50">
      <div className="flex justify-around items-center h-16">
        {navItems.map(({ label, icon: Icon, to }) => {
          // Highlight active nav item if path matches
          const isActive = location.pathname === to;

          return (
            <Link
              key={label}
              to={to}
              className={`flex flex-col items-center 
                ${isActive ? "text-black" : "text-gray-500"} 
                hover:text-black`}
            >
              <Icon className="w-6 h-6 mb-1" />
              <span className="text-xs font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
