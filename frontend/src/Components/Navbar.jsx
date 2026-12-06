import { useEffect, useRef, useState } from "react";
import {
  LayoutGrid,
  User,
  BriefcaseBusiness,
  Building2,
  GraduationCap,
  Shirt,
  Utensils,
  HeartPulse,
  House,
  Dumbbell,
  Cpu,
  Plane,
  Ellipsis,
  ExternalLink,
  BadgeCheck,
  Moon,
  Search,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button, Input, Modal, Tooltip } from "../Ui";
import { searchInstagramHandles } from "../services/api";
import { getInstagramProfileUrl } from "../services/instagram";

const defaultLinks = [
  { label: "Daily", href: "/daily" },
  { label: "Categories", href: "/categories" },
  { label: "About", href: "/about" },
  { label: "Rules", href: "/rules" },
];

const catLinks = [
  {
    label: "All",
    href: "#all",
    icon: LayoutGrid,
  },
  {
    label: "Personal",
    href: "#personal",
    icon: User,
  },
  {
    label: "Business",
    href: "#business",
    icon: BriefcaseBusiness,
  },
  {
    label: "Enterprise",
    href: "#enterprise",
    icon: Building2,
  },
  {
    label: "Education",
    href: "#education",
    icon: GraduationCap,
  },
  {
    label: "Fashion & Beauty",
    href: "#fashion-beauty",
    icon: Shirt,
  },
  {
    label: "Food & Beverage",
    href: "#food-beverage",
    icon: Utensils,
  },
  {
    label: "Health & Wellness",
    href: "#health-wellness",
    icon: HeartPulse,
  },
  {
    label: "Home & Garden",
    href: "#home-garden",
    icon: House,
  },
  {
    label: "Sports & Fitness",
    href: "#sports-fitness",
    icon: Dumbbell,
  },
  {
    label: "Technology",
    href: "#technology",
    icon: Cpu,
  },
  {
    label: "Travel & Tourism",
    href: "#travel-tourism",
    icon: Plane,
  },
  {
    label: "Other",
    href: "#other",
    icon: Ellipsis,
  },
];

const SEARCH_MIN_LENGTH = 3;
const SEARCH_DEBOUNCE_MS = 300;

const Navbar = ({
  brand = "instabid.lol",
  links = defaultLinks,
  categoryLinks = catLinks,
  ctaLabel = "Get Started",
  onCtaClick,
  selectedCategory,
  onCategoryChange,
  showCategories = true,
  activeUsers = 0,
  theme = "light",
  onThemeToggle,
}) => {
  const activeLink = selectedCategory ?? categoryLinks[0]?.label ?? "All";
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const searchPanelRef = useRef(null);

  useEffect(() => {
    if (isSearchOpen) {
      document.getElementById("navbar-instagram-search")?.focus();
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return undefined;

    const handleOutsideClick = (event) => {
      if (!searchPanelRef.current?.contains(event.target)) closeSearch();
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isSearchOpen]);

  useEffect(() => {
    const trimmedTerm = searchTerm.trim();
    if (!isSearchOpen || trimmedTerm.length < SEARCH_MIN_LENGTH) {
      setSearchResults([]);
      setIsSearching(false);
      return undefined;
    }

    let active = true;
    const timeoutId = window.setTimeout(async () => {
      setIsSearching(true);
      try {
        const data = await searchInstagramHandles(trimmedTerm);
        if (active)
          setSearchResults(Array.isArray(data?.results) ? data.results : []);
      } catch (error) {
        console.error("Failed to search Instagram handles:", error);
        if (active) setSearchResults([]);
      } finally {
        if (active) setIsSearching(false);
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [isSearchOpen, searchTerm]);

  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearchTerm("");
    setSearchResults([]);
  };

  const handleUserSelect = (account) => {
    setSelectedUser(account);
    closeSearch();
  };

  const getPriceValue = (amount) => {
    const numericAmount = Number(amount || 0);
    return `₹${Number.isFinite(numericAmount) ? numericAmount.toLocaleString("en-IN") : 0}`;
  };

  return (
    <header className="relative z-30 text-[var(--color-text)]">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex w-full max-w-4xl items-center justify-between px-3 pt-6 pb-2 sm:px-0"
      >
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link
            to="/"
            className="flex min-w-0 items-center gap-2 font-bold tracking-tight text-[var(--color-primary)] sm:gap-3"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--color-primary)] text-sm font-bold text-[var(--color-primary-content)]">
              A
            </span>
            <span className="truncate text-base sm:text-lg">{brand}</span>
          </Link>
          <Tooltip content="Active visitors in the last 90 seconds">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-1 text-[10px] font-semibold text-[var(--color-primary)] sm:gap-1.5 sm:px-2 sm:text-xs">
              <span className="relative flex h-2 w-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-green-400 opacity-40" />
                <span className="absolute inset-0 animate-ping rounded-full bg-green-400 opacity-60 [animation-delay:500ms]" />
                <span className="relative h-2 w-2 rounded-full bg-green-500" />
              </span>
              {activeUsers} Online
            </span>
          </Tooltip>
        </div>

        <div className="ml-2 flex shrink-0 items-center gap-1">
          <div className="hidden items-center gap-8 md:flex">
            {links.map((link) =>
              link.href.startsWith("/") ? (
                <Link
                  key={link.label}
                  to={link.href}
                  className="text-sm font-medium text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-primary)]"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-sm font-medium text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-primary)]"
                >
                  {link.label}
                </a>
              ),
            )}
          </div>

          <Tooltip content="Search Instagram handles" position="bottom">
            <button
              type="button"
              onClick={() => setIsSearchOpen((open) => !open)}
              aria-label="Search Instagram handles"
              aria-expanded={isSearchOpen}
              className="inline-flex h-8 w-8 items-center justify-center border-0 bg-transparent p-0 text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-primary)]"
            >
              <Search size={17} />
            </button>
          </Tooltip>

          <Tooltip
            content={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            position="bottom"
          >
            <button
              type="button"
              onClick={onThemeToggle}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              className="inline-flex h-8 w-8 items-center justify-center border-0 bg-transparent p-0 text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-primary)]"
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </Tooltip>
        </div>
      </nav>
      {isSearchOpen ? (
        <div
          ref={searchPanelRef}
          className="absolute left-1/2 top-[4.5rem] z-50 w-[calc(100%-1.5rem)] max-w-4xl -translate-x-1/2"
        >
          <Input
            id="navbar-instagram-search"
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") closeSearch();
            }}
            placeholder="Search Instagram handles"
            rounded="full"
            className="w-full"
          />

          {searchTerm.trim() ? (
            <div className="mt-2 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-lg">
              {searchTerm.trim().length < SEARCH_MIN_LENGTH ? (
                <p className="px-4 py-3 text-sm text-[var(--color-text-secondary)]">
                  Enter at least {SEARCH_MIN_LENGTH} characters to search.
                </p>
              ) : isSearching ? (
                <p className="px-4 py-3 text-sm text-[var(--color-text-secondary)]">
                  Searching...
                </p>
              ) : searchResults.length > 0 ? (
                <div className="max-h-72 overflow-y-auto py-1">
                  {searchResults.map((account) => (
                    <button
                      key={account.id}
                      type="button"
                      onClick={() => handleUserSelect(account)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-[var(--color-background)]"
                    >
                      <span className="min-w-0 truncate font-medium text-[var(--color-text)]">
                        @{account.instagram_handle}
                      </span>
                      <span className="shrink-0 text-xs text-[var(--color-text-muted)]">
                        {account.category?.relation || "Uncategorized"}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="px-4 py-3 text-sm text-[var(--color-text-secondary)]">
                  No Instagram handles found.
                </p>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
      <Modal
        open={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        size="lg"
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSelectedUser(null)}
              // leftIcon={<X size={16} />}
              className="rounded-full"
            >
              Close
            </Button>
            <a
              href={getInstagramProfileUrl(selectedUser)}
              target="_blank"
              rel="noopener noreferrer"
              className="ui-focus-ring inline-flex h-8 items-center justify-center gap-2 rounded-full border border-[var(--ui-primary)] bg-[var(--ui-primary)] px-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-[var(--ui-primary-hover)]"
            >
              <ExternalLink size={16} />
              Visit profile
            </a>
          </div>
        }
      >
        {selectedUser ? (
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(135deg,rgba(42,157,143,0.14),rgba(255,255,255,0.8))] p-4">
              <div className="relative flex items-center gap-3">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border-4 border-white bg-[var(--ui-primary-soft)] shadow-md">
                  {selectedUser.image ? (
                    <img
                      src={selectedUser.image}
                      alt={`${selectedUser.instagram_handle} profile`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[var(--ui-text-muted)]">
                      <UserRound size={40} strokeWidth={1.7} />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="flex items-center gap-1 truncate text-2xl font-semibold text-[var(--ui-text)]">
                    <span className="truncate">
                      @{selectedUser.instagram_handle}
                    </span>
                    {selectedUser.blue_tick ? (
                      
                        <BadgeCheck
                          size={20}
                          className="shrink-0 text-white"
                          fill="#0ea5e9"
                        />
                      
                    ) : null}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className="rounded-full bg-white/80 px-2.5 py-1 text-xs font-semibold text-[var(--ui-primary)]">
                      {selectedUser.category?.relation || "Account profile"}
                    </span>
                    <span className="rounded-full bg-white/80 px-2.5 py-1 text-xs font-semibold text-[var(--ui-text)]">
                      {getPriceValue(selectedUser.amount)} claim
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 rounded-xl bg-[var(--ui-background)] py-2.5 text-center">
              {[
                ["Followers", selectedUser.followers],
                ["Following", selectedUser.following],
                ["Posts", selectedUser.posts],
              ].map(([label, value]) => (
                <div key={label} className="min-w-0 px-2">
                  <p className="truncate text-lg font-semibold text-[var(--ui-text)]">
                    {value == null || value === ""
                      ? "-"
                      : Number.isFinite(Number(value))
                        ? Number(value).toLocaleString()
                        : value}
                  </p>
                  <p className="mt-1 text-[11px] font-medium uppercase tracking-wide text-[var(--ui-text-muted)]">
                    {label}
                  </p>
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-[var(--ui-background)] px-4 py-3">
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--ui-text-muted)]">
                About this account
              </p>
              <p className="whitespace-pre-line text-sm leading-6 text-[var(--ui-text)]">
                {selectedUser.bio || "No bio available."}
              </p>
            </div>
          </div>
        ) : null}
      </Modal>
      {showCategories ? (
        <div className="belownavbar scrollbar-hide mx-2 mt-2 flex w-[calc(100%-1rem)] max-w-4xl items-center justify-between gap-1 overflow-x-auto rounded-4xl bg-[var(--color-primary)] px-2 py-1 sm:mx-auto sm:w-full sm:px-6 lg:px-1">
          {categoryLinks.map((link) => {
            const isActive = activeLink === link.label;
            const Icon = link.icon;

            return (
              <a
                key={link.label}
                href={link.href}
                onClick={(event) => {
                  event.preventDefault();
                  if (onCategoryChange) {
                    onCategoryChange(link.label);
                  }
                }}
                className={[
                  "shrink-0 flex gap-1 items-center rounded-full px-2 py-1 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-[var(--color-surface)] text-[var(--color-text)] shadow-sm"
                    : "text-[var(--color-primary-content)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]",
                ].join(" ")}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{link.label}</span>
              </a>
            );
          })}
        </div>
      ) : null}
    </header>
  );
};

export default Navbar;
