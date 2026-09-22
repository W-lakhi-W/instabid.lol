import { useEffect, useState } from "react";
import { getCategories, getDailyRankings, getSundaris } from "../services/api";
import "./About.css";

const initialStats = [
  { value: "-", label: "listed accounts", tone: "primary" },
  { value: "-", label: "categories", tone: "default" },
  { value: "-", label: "highest claim", tone: "accent" },
  { value: "-", label: "listed today", tone: "default" },
  { value: "-", label: "daily boards", tone: "default" },
  { value: "-", label: "top category", tone: "accent" },
];

const formatAmount = (amount) => {
  const value = Number(amount || 0);
  return Number.isFinite(value) ? `$${value.toLocaleString("en-US")}` : "-";
};

const About = () => {
  const [stats, setStats] = useState(initialStats);

  useEffect(() => {
    let active = true;

    const loadStats = async () => {
      try {
        const [allAccounts, todayAccounts, categories, dailyBoards] =
          await Promise.all([
            getSundaris({ page: 1, period: "all-time", category: "All" }),
            getSundaris({ page: 1, period: "today", category: "All" }),
            getCategories(),
            getDailyRankings({ category: "All" }),
          ]);
        const topAccount = allAccounts?.results?.[0];

        if (active) {
          setStats([
            {
              value: Number(allAccounts?.count || 0).toLocaleString("en-US"),
              label: "listed accounts",
              tone: "primary",
            },
            {
              value: String(Array.isArray(categories) ? categories.length : 0),
              label: "categories",
              tone: "default",
            },
            {
              value: formatAmount(topAccount?.amount),
              label: topAccount?.instagram_handle
                ? `highest claim · @${topAccount.instagram_handle}`
                : "highest claim",
              tone: "accent",
            },
            {
              value: Number(todayAccounts?.count || 0).toLocaleString("en-US"),
              label: "listed today",
              tone: "default",
            },
            {
              value: String(
                Array.isArray(dailyBoards) ? dailyBoards.length : 0,
              ),
              label: "daily boards",
              tone: "default",
            },
            {
              value: topAccount?.category?.relation || "-",
              label: "top category",
              tone: "accent",
            },
          ]);
        }
      } catch (error) {
        console.error("Failed to load about page stats:", error);
      }
    };

    loadStats();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="about-page px-4 pb-16 pt-4 sm:px-6">
      <div className="about-content mx-auto w-full max-w-4xl">
        <section className="about-intro">
          <h1>About</h1>
          <p>
            instabid.lol started as <em>a simple side project</em>: a place to
            discover accounts, see what is ranking, and claim a spot.
          </p>
        </section>

        <section className="about-story">
          <h2>Then it went live</h2>
          <p>The rankings are live and changing with every new claim.</p>
          <p>A few things happening across the board:</p>

          <div className="about-stats">
            {stats.map((stat) => (
              <article
                className={`about-stat about-stat-${stat.tone}`}
                key={stat.label}
              >
                <strong>
                  {stat.value}
                </strong>
                <span>{stat.label}</span>
              </article>
            ))}
          </div>
        </section>

        <p className="about-footer-copy">
          Browse the categories, follow the daily rankings, and claim your place
          when you are ready.
        </p>
      </div>
    </main>
  );
};

export default About;
