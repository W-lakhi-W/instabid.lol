import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  BriefcaseBusiness,
  Building2,
  Cpu,
  Dumbbell,
  Ellipsis,
  GraduationCap,
  HeartPulse,
  House,
  LayoutGrid,
  Plane,
  Shirt,
  User,
  Utensils,
  UserRound,
} from "lucide-react";
import { getCategoryRankings } from "../services/api";
import { Avatar } from "../Ui";
import "./Categories.css";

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

const categoryIcons = [
  LayoutGrid,
  BriefcaseBusiness,
  Cpu,
  User,
  Building2,
  GraduationCap,
];

const formatAmount = (amount) => {
  const value = Number(amount || 0);
  return `$${Number.isFinite(value) ? value.toLocaleString("en-US") : 0}`;
};

const Categories = () => {
  const { onCategoryChange } = useOutletContext() || {};
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadCategoryRankings = async () => {
      setLoading(true);

      try {
        const data = await getCategoryRankings();
        const results = Array.isArray(data)
          ? data.map((category, index) => ({
              name: category.name,
              icon:
                iconMap[category.name] ||
                categoryIcons[index % categoryIcons.length],
              accounts: Array.isArray(category.accounts)
                ? category.accounts
                : [],
            }))
          : [];

        if (active) setCategories(results);
      } catch (error) {
        console.error("Failed to load category rankings:", error);
        if (active) setCategories([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadCategoryRankings();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="categories-page px-4 pb-16 pt-4 sm:px-6">
      <div className="mx-auto w-full max-w-4xl">
        <div className="categories-heading">
          <h1>Browse categories</h1>
          <p>Explore the strongest accounts across every category.</p>
        </div>

        {loading ? (
          <p className="categories-status">Loading categories...</p>
        ) : categories.length === 0 ? (
          <p className="categories-status">No categories available yet.</p>
        ) : (
          <div className="categories-grid">
            {categories.map(({ name, icon: Icon, accounts }) => (
              <Link
                key={name}
                to="/"
                className="category-card"
                onClick={() => onCategoryChange?.(name)}
              >
                <div className="category-card-heading">
                  <span className="category-icon">
                    <Icon size={20} strokeWidth={1.8} />
                  </span>
                  <h2>{name}</h2>
                </div>
                <div className="category-accounts">
                  {accounts.map((account, index) => (
                    <div
                      className="category-account"
                      key={account.id ?? `${name}-${index}`}
                    >
                      <span className="category-rank">#{index + 1}</span>
                      <Avatar
                        src={account.image}
                        fallback={<UserRound size={18} strokeWidth={1.7} />}
                        size="sm"
                      />
                      <span className="category-account-name">
                        @{account.instagram_handle}
                      </span>
                      <strong>{formatAmount(account.amount)}</strong>
                    </div>
                  ))}
                  {accounts.length === 0 ? (
                    <p className="category-empty">No ranked accounts yet.</p>
                  ) : null}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default Categories;
