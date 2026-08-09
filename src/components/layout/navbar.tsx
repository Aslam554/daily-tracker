"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Settings } from "lucide-react";
import { useState } from "react";
import { SearchModal } from "./search-modal";
import { ThemeSelectorDropdown } from "@/components/theme-selector";

export function Navbar() {
  const pathname = usePathname();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const navLinks = [
    { name: "All Days", href: "/all-days" },
    { name: "Today", href: "/today", matchHome: true },
    { name: "Role-wise Prep", href: "/role-wise" },
    { name: "Analytics", href: "/analytics" },
  ];

  const handleSearchFocus = () => {
    setIsSearchOpen(true);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-theme-card/90 backdrop-blur-md border-b border-theme transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            {/* Nav Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
              {navLinks.map((link) => {
                const isActive =
                  pathname === link.href ||
                  (link.matchHome && pathname === "/");
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-sm font-mono whitespace-nowrap transition-all duration-150 rounded-lg px-4 py-2 border ${
                      isActive
                        ? "bg-theme-dark text-theme-inverse border-theme-dark shadow-xs font-medium"
                        : "bg-theme-card text-theme-main border-theme hover:bg-theme-subtle"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </div>

            {/* Right Controls: Search, Theme Selector & Settings */}
            <div className="flex items-center gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
                <input
                  type="text"
                  placeholder="Search topics..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsSearchOpen(true);
                  }}
                  onFocus={handleSearchFocus}
                  className="w-full pl-9 pr-4 py-1.5 text-sm bg-theme-subtle hover:bg-theme-card focus:bg-theme-card border border-theme rounded-lg font-mono text-theme-main placeholder:text-theme-muted focus:outline-none focus:ring-1 focus:ring-theme-dark transition-colors"
                />
              </div>

              <ThemeSelectorDropdown />

              <Link
                href="/settings"
                title="Settings"
                className={`p-2 rounded-lg border font-mono text-xs transition-colors flex items-center justify-center shrink-0 ${
                  pathname === "/settings"
                    ? "bg-theme-dark text-theme-inverse border-theme-dark"
                    : "bg-theme-card text-theme-main border-theme hover:bg-theme-subtle"
                }`}
              >
                <Settings className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Global Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        initialQuery={searchQuery}
      />
    </>
  );
}
