import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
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
} from "lucide-react";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";
import { getCategories, heartbeatActiveUser } from "../services/api";

const iconMap = {
  All: LayoutGrid,
  Personal: User,
  Business: BriefcaseBusiness,
  Enterprise: Building2,
  Education: GraduationCap,
  "Fashion & Beauty": Shirt,
  "Food & Beverage": Utensils,
  "Health & Wellness": HeartPulse,
  "Home & Garden": House,
  "Sports & Fitness": Dumbbell,
  Technology: Cpu,
  "Travel & Tourism": Plane,
  Other: Ellipsis,
};

const defaultCategoryLinks = [
  { label: "All", href: "#all", icon: LayoutGrid },
  { label: "Personal", href: "#personal", icon: User },
  { label: "Business", href: "#business", icon: BriefcaseBusiness },
  { label: "Enterprise", href: "#enterprise", icon: Building2 },
  { label: "Education", href: "#education", icon: GraduationCap },
  { label: "Fashion & Beauty", href: "#fashion-beauty", icon: Shirt },
  { label: "Food & Beverage", href: "#food-beverage", icon: Utensils },
  { label: "Health & Wellness", href: "#health-wellness", icon: HeartPulse },
  { label: "Home & Garden", href: "#home-garden", icon: House },
  { label: "Sports & Fitness", href: "#sports-fitness", icon: Dumbbell },
  { label: "Technology", href: "#technology", icon: Cpu },
  { label: "Travel & Tourism", href: "#travel-tourism", icon: Plane },
  { label: "Other", href: "#other", icon: Ellipsis },
];

function PublicLayout() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [categoryLinks, setCategoryLinks] = useState(defaultCategoryLinks);
  const [categories, setCategories] = useState([]);
  const [activeUsers, setActiveUsers] = useState(0);
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "light";
    return window.localStorage.getItem("instabid-theme") || "light";
  });
  const location = useLocation();
  const selectCategoryAndGoHome = (category) => {
    setSelectedCategory(category);
  };

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location.pathname, location.search]);

  const toggleTheme = () => {
    document.documentElement.classList.add("theme-transition");
    setTheme((current) => (current === "dark" ? "light" : "dark"));
    window.setTimeout(() => {
      document.documentElement.classList.remove("theme-transition");
    }, 320);
  };

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("instabid-theme", theme);
  }, [theme]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const categories = await getCategories();
        const mappedCategories = Array.isArray(categories)
          ? categories.map((category) => {
              const label = category?.relation || "Other";
              return {
                label,
                href: `#${String(label).toLowerCase().replace(/\s+/g, "-")}`,
                icon: iconMap[label] || LayoutGrid,
              };
            })
          : [];

        if (mappedCategories.length > 0) {
          setCategories(categories);
          setCategoryLinks([
            { label: "All", href: "#all", icon: LayoutGrid },
            ...mappedCategories,
          ]);
        }
      } catch (error) {
        console.error("Failed to load categories:", error);
      }
    };

    loadCategories();
  }, []);

  useEffect(() => {
    const storageKey = "instabid-active-visitor-id";
    let visitorId = window.localStorage.getItem(storageKey);

    if (!visitorId) {
      visitorId =
        window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
      window.localStorage.setItem(storageKey, visitorId);
    }

    const updateActiveUsers = async () => {
      try {
        const data = await heartbeatActiveUser(visitorId);
        setActiveUsers(Number(data?.active_users) || 0);
      } catch (error) {
        console.error("Failed to update active users:", error);
      }
    };

    updateActiveUsers();
    const intervalId = window.setInterval(updateActiveUsers, 30000);
    const apiBaseUrl = import.meta.env.VITE_API_URL || "/api";
    const activeUsersUrl = `${apiBaseUrl.replace(/\/$/, "")}/active-users/`;
    const leaveActiveUsers = () => {
      const body = JSON.stringify({ visitor_id: visitorId, active: false });
      const payload = new Blob([body], { type: "application/json" });

      if (navigator.sendBeacon) {
        navigator.sendBeacon(activeUsersUrl, payload);
      } else {
        fetch(activeUsersUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          keepalive: true,
        }).catch(() => {});
      }
    };
    window.addEventListener("pagehide", leaveActiveUsers);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("pagehide", leaveActiveUsers);
    };
  }, []);

  return (
    <div>
      <Navbar
        categoryLinks={categoryLinks}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        activeUsers={activeUsers}
        theme={theme}
        onThemeToggle={toggleTheme}
        showCategories={
          location.pathname !== "/daily" &&
          location.pathname !== "/categories" &&
          location.pathname !== "/about" &&
          location.pathname !== "/rules"
        }
      />
      <div
        className="page-transition"
        key={`${location.pathname}${location.search}`}
      >
        <Outlet
          context={{
            selectedCategory,
            onCategoryChange: selectCategoryAndGoHome,
            categoryLinks,
            categories,
          }}
        />
      </div>
      <Footer activeUsers={activeUsers} categories={categories} />
    </div>
  );
}

export default PublicLayout;
