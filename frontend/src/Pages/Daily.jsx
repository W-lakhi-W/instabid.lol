import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { UserRound } from "lucide-react";
import { getDailyRankings } from "../services/api";
import "./Daily.css";

const PAGE_SIZE = 3;

const formatDate = (value) =>
  new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));

const formatAmount = (amount) => {
  const numericAmount = Number(amount || 0);
  return `$${Number.isFinite(numericAmount) ? numericAmount.toLocaleString("en-US") : 0}`;
};

const formatTime = (value) => {
  if (!value) return "recently";

  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
};

const Daily = () => {
  const { selectedCategory = "All" } = useOutletContext() || {};
  const [days, setDays] = useState([]);
  const [visibleDays, setVisibleDays] = useState(PAGE_SIZE);
  const [expandedDays, setExpandedDays] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadRankings = async () => {
      setLoading(true);
      try {
        const data = await getDailyRankings({ category: selectedCategory });
        if (active) {
          setDays(Array.isArray(data) ? data : []);
          setVisibleDays(PAGE_SIZE);
          setExpandedDays(new Set());
        }
      } catch (error) {
        console.error("Failed to load daily rankings:", error);
        if (active) setDays([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadRankings();
    return () => {
      active = false;
    };
  }, [selectedCategory]);

  return (
    <main className="daily-page w-full px-4 pb-16 pt-4 sm:px-6">
      <div className="mx-auto w-full max-w-4xl">
        <div className="categories-heading">
          <h1>Daily</h1>
          <p>
            Explore the top Instagram accounts that have been ranked by date.
          </p>
        </div>
        {loading ? (
          <div className="daily-loading py-20 text-center text-sm">
            Loading daily ranks...
          </div>
        ) : days.length === 0 ? (
          <div className="daily-empty px-6 py-16 text-center">
            <h2 className="text-xl font-semibold">No daily ranks yet</h2>
            <p className="mt-2 text-sm">
              Paid account claims will appear here by date.
            </p>
          </div>
        ) : (
          <div className="daily-list space-y-8">
            {days.slice(0, visibleDays).map((day) => (
              <section key={day.date} className="daily-section min-w-0">
                <div className="daily-date-row">
                  <h2>{formatDate(day.date)}</h2>
                  <span>{day.accounts.length} listings</span>
                </div>
                <div className="daily-accounts">
                  {(expandedDays.has(day.date)
                    ? day.accounts
                    : day.accounts.slice(0, 3)
                  ).map((account, index) => (
                    <article
                      key={`${day.date}-${account.id}-${index}`}
                      className="daily-account"
                      onClick={() =>
                        window.open(
                          account.profile_url ||
                            `https://www.instagram.com/${account.instagram_handle}/`,
                          "_blank",
                          "noopener,noreferrer",
                        )
                      }
                    >
                      <span className="daily-rank">#{index + 1}</span>
                      <div className="daily-avatar">
                        {account.image ? (
                          <img src={account.image} alt="" />
                        ) : (
                          <UserRound
                            size={28}
                            strokeWidth={1.7}
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="daily-account-copy">
                        <h3>@{account.instagram_handle}</h3>
                        <p>
                          {account.bio ||
                            "Instagram account with a place on today's board."}
                        </p>
                        <div className="daily-meta">
                          <strong>
                            {account.category?.relation || "Instagram"}
                          </strong>
                          <span>
                            {formatTime(account.latest_payment_created_at)}
                          </span>
                        </div>
                      </div>
                      <strong className="daily-amount">
                        {formatAmount(account.amount)}
                      </strong>
                    </article>
                  ))}
                </div>
                {day.accounts.length > 3 ? (
                  <button
                    type="button"
                    className="daily-show-all"
                    onClick={() =>
                      setExpandedDays((current) => {
                        const next = new Set(current);
                        if (next.has(day.date)) next.delete(day.date);
                        else next.add(day.date);
                        return next;
                      })
                    }
                  >
                    {expandedDays.has(day.date)
                      ? "Show top 3"
                      : "Show all ranks"}
                  </button>
                ) : null}
              </section>
            ))}
          </div>
        )}

        {!loading && visibleDays < days.length ? (
          <button
            type="button"
            onClick={() => setVisibleDays((count) => count + PAGE_SIZE)}
            className="daily-load-more mx-auto mt-12 block rounded-full px-6 py-2.5 text-sm font-bold transition-colors"
          >
            Show more days
          </button>
        ) : null}
      </div>
    </main>
  );
};

export default Daily;
