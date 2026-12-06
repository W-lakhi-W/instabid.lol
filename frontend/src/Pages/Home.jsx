import React, { useCallback, useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Badge,
  Button,
  Divider,
  HorizontalCard,
  Modal,
  Pagination,
  RoundButton,
  Tooltip,
} from "../Ui";
import Payment from "../Components/Payment";
import { getSundaris } from "../services/api";
import { getInstagramProfileUrl } from "../services/instagram";
import "./Home.css";
import {
  BadgeCheck,
  ExternalLink,
  Trophy,
  ImageOff,
  UserRound,
  X,
} from "lucide-react";

const Home = () => {
  const maxDisplayedAccounts = 50;
  const { selectedCategory = "All", categories = [] } =
    useOutletContext() || {};
  const [selected, setSelected] = useState("All-time");
  const [price, setPrice] = useState(10);
  const [selectedRank, setSelectedRank] = useState(1);
  const [sundaris, setSundaris] = useState([]);
  const [sidebarSundaris, setSidebarSundaris] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedAccount, setSelectedAccount] = useState(null);

  const priceCategoryRef = useRef(null);

  const loadSundaris = useCallback(async () => {
    const period = selected === "Today" ? "today" : "all-time";
    const sidebarPeriod = selected === "Today" ? "all-time" : "today";

    try {
      const [data, sidebarData] = await Promise.all([
        getSundaris({ page, period, category: selectedCategory }),
        getSundaris({
          page: 1,
          period: sidebarPeriod,
          category: selectedCategory,
        }),
      ]);
      const mainResults = Array.isArray(data?.results) ? data.results : [];
      const sidebarResults = Array.isArray(sidebarData?.results)
        ? sidebarData.results
        : [];

      setSundaris(mainResults);
      setSidebarSundaris(sidebarResults.slice(0, 10));
      setTotalPages(Number(data?.total_pages) || 1);

      if (priceCategoryRef.current !== selectedCategory) {
        const allTimeResults =
          period === "all-time" ? mainResults : sidebarResults;
        const topAmount = Number(allTimeResults[0]?.amount);
        setSelectedRank(1);
        setPrice(Number.isFinite(topAmount) ? topAmount + 1 : 10);
        priceCategoryRef.current = selectedCategory;
      }
    } catch (error) {
      console.error("Failed to load Sundaris:", error);
      setSundaris([]);
      setSidebarSundaris([]);
      setTotalPages(1);
    }
  }, [page, selected, selectedCategory]);

  useEffect(() => {
    loadSundaris();
  }, [loadSundaris]);

  useEffect(() => {
    setPage(1);
  }, [selectedCategory]);

  const handlePriceChange = (delta) => {
    setPrice((prevPrice) => Math.max(0, prevPrice + delta));
  };

  const handlePriceInput = (e) => {
    const value = e.target.value;

    if (value === "") {
      setPrice("");
      return;
    }

    const numericValue = Number(value);

    if (!Number.isNaN(numericValue)) {
      setPrice(Math.max(0, numericValue));
    }
  };

  const visibleSundaris = sundaris.slice(0, maxDisplayedAccounts);
  const leftList = visibleSundaris;
  const rightList = sidebarSundaris;
  const hasAccounts = visibleSundaris.length > 0;

  const getPriceValue = (amount) => {
    const numericAmount = Number(amount || 0);
    return `₹${Number.isFinite(numericAmount) ? numericAmount.toLocaleString("en-IN") : 0}`;
  };

  const getMainRank = (index) => (page - 1) * maxDisplayedAccounts + index + 1;

  const getCardTone = (index, total = 5) => {
    if (index === 0) return "dark";
    if (index === 1) return "soft";
    if (index === 2) return "muted";
    if (index >= 3) return "light";

    const ratio = index / Math.max(total - 1, 1);
    if (ratio < 0.35) return "soft";
    if (ratio < 0.7) return "muted";
    return "light";
  };

  const focusInstagramHandleInput = () => {
    setTimeout(() => {
      const input = document.querySelector(
        'input[placeholder="@instagram_handle"]',
      );

      if (input) {
        input.focus();
        input.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 50);
  };

  const handleClaimRankClick = ({ rank, amount }) => {
    if (!Number.isFinite(Number(amount))) return;

    setSelectedRank(Number(rank) || 1);
    setPrice(Number(amount) + 1);
    focusInstagramHandleInput();
  };

  const handleAccountClick = (account) => {
    setSelectedAccount(account);
  };

  const handlePaymentSuccess = async () => {
    priceCategoryRef.current = null;
    setSelectedRank(1);
    setPage(1);
    await loadSundaris();
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="home-page w-full min-w-0 p-2">
        <div className="flex flex-col items-center justify-center gap-2">
          <div className="my-5 inline-flex gap-1.5 rounded-full bg-[var(--color-background)] p-1 shadow-sm">
            {["All-time", "Today"].map((option) => {
              const isActive = selected === option;

              return (
                <Tooltip
                  key={option}
                  content={
                    option === "All-time"
                      ? "View all-time rankings"
                      : "View today's rankings"
                  }
                >
                  <button
                    type="button"
                    onClick={() => {
                      setPage(1);
                      setSelected(option);
                    }}
                    className={[
                      "flex items-center rounded-full px-3 py-1 font-semibold transition-all duration-200",
                      isActive
                        ? "bg-[var(--color-primary)] text-xs text-white shadow-sm"
                        : "text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text)]",
                    ].join(" ")}
                  >
                    {option === "All-time" ? (
                      <Trophy size={16} className="inline-block mr-1" />
                    ) : (
                      <span className="relative flex mr-2 h-3 w-3">
                        <span className="absolute inset-0 animate-ping rounded-full bg-red-400 opacity-40" />
                        <span className="absolute inset-0 animate-ping rounded-full bg-red-400 opacity-60 [animation-delay:500ms]" />
                        <span className="relative h-3 w-3 rounded-full bg-red-500" />
                      </span>
                    )}
                    {option}
                  </button>
                </Tooltip>
              );
            })}
          </div>
          <div className="flex w-full items-center justify-center gap-2 px-2">
            <div className="flex max-w-full flex-wrap items-center justify-center gap-2 text-lg text-[var(--color-text-secondary)] sm:text-4xl">
              <span>Claim #{selectedRank} for</span>
              <RoundButton
                size="sm"
                tooltip="Decrease claim price"
                className="!h-6 !w-6 !min-h-6 !min-w-6 !rounded-full text-sm"
                onClick={() => handlePriceChange(-1)}
              >
                -
              </RoundButton>

              <div className="flex items-center gap-2">
                <span>₹</span>
                <input
                  type="number"
                  min="0"
                  value={price}
                  onChange={handlePriceInput}
                  style={{
                    width: `${Math.max(String(price || "").length, 0)}ch`,
                  }}
                  className="
                outline-none
                focus:outline-none
                focus:ring-0
                w-auto"
                />
              </div>
              <RoundButton
                size="xs"
                tooltip="Increase claim price"
                className="!h-6 !w-6 !min-h-6 !min-w-6 !rounded-full text-sm"
                onClick={() => handlePriceChange(1)}
              >
                +
              </RoundButton>
            </div>
          </div>
        </div>
        <div className="mt-4 flex justify-center">
          <Payment
            amount={Number(price) || 0}
            rank={selectedRank}
            categories={categories}
            onPaymentSuccess={handlePaymentSuccess}
          />
        </div>

        {!hasAccounts ? (
          <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-8 py-12 text-center">
            <div className="mb-4 flex h-20 w-20 items-center justify-center text-[var(--ui-primary)]">
              <ImageOff size={52} strokeWidth={1.4} />
            </div>
            <h3 className="text-2xl font-semibold text-[var(--ui-text)]">
              No accounts yet
            </h3>
            <p className="mt-2 max-w-sm text-sm text-[var(--ui-text-muted)]">
              There are no Instagram accounts available in this list right now.
            </p>
          </div>
        ) : selected === "All-time" ? (
          <div className="mx-auto grid w-full max-w-4xl grid-cols-1 gap-6 lg:grid-cols-[7fr_3fr]">
            <div>
              <div className="w-full flex flex-col items-center justify-center">
                {leftList.map((account, index) => (
                  <React.Fragment
                    key={account.id ?? `${account.instagram_handle}-${index}`}
                  >
                    <div
                      className={`${index >= 3 ? "mt-0" : "mt-4"} max-w-4xl w-full flex items-center`}
                    >
                      <HorizontalCard
                        title={account.instagram_handle}
                        blueTick={account.blue_tick}
                        subtitle={
                          account.category?.relation || "Instagram Account"
                        }
                        price={getPriceValue(account.amount)}
                        image={
                          account.image ||
                          account.instagram_handle?.slice(0, 2).toUpperCase() ||
                          "IG"
                        }
                        rank={getMainRank(index)}
                        tone={getCardTone(index, leftList.length || 5)}
                        className={
                          index >= 3
                            ? "border-b border-[var(--color-text-muted)]"
                            : ""
                        }
                        flat={index >= 3}
                        onClaim={handleClaimRankClick}
                        onClick={() => handleAccountClick(account)}
                      />
                    </div>
                    {(index + 1) % 10 === 0 ? (
                      <Divider
                        label={
                          <Badge variant="primary">
                            Top {getMainRank(index)}
                          </Badge>
                        }
                        className="my-6 w-full max-w-4xl"
                      />
                    ) : null}
                    {index === 9 && rightList.length > 0 ? (
                      <div className="my-4 w-full min-w-0 px-1 lg:hidden">
                        <div className="flex items-center justify-between gap-3 text-base font-medium text-[var(--color-text)]">
                          <div className="flex items-center">
                            <span className="relative mr-2 flex h-3 w-3">
                              <span className="absolute inset-0 animate-ping rounded-full bg-[var(--color-primary)] opacity-40" />
                              <span className="absolute inset-0 animate-ping rounded-full bg-[var(--color-primary)] opacity-60 [animation-delay:500ms]" />
                              <span className="relative h-3 w-3 rounded-full bg-[var(--color-primary)]" />
                            </span>
                            Today's top rankings
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelected("Today")}
                            className="shrink-0 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] hover:underline"
                          >
                            See all
                          </button>
                        </div>
                        <div className="mt-2 grid gap-2">
                          {rightList.map((topAccount, topIndex) => (
                            <HorizontalCard
                              key={
                                topAccount.id ??
                                `${topAccount.instagram_handle}-${topIndex}`
                              }
                              title={topAccount.instagram_handle}
                              blueTick={topAccount.blue_tick}
                              price={getPriceValue(topAccount.amount)}
                              image={
                                topAccount.image ||
                                topAccount.instagram_handle
                                  ?.slice(0, 2)
                                  .toUpperCase() ||
                                "IG"
                              }
                              rank={topIndex + 1}
                              compact
                              className="!w-full !max-w-none !border-0 !bg-transparent !shadow-none"
                              tone={getCardTone(
                                topIndex,
                                rightList.length || 5,
                              )}
                              onClaim={handleClaimRankClick}
                              onClick={() => handleAccountClick(topAccount)}
                              showClaimBadge={false}
                              useBackground={false}
                              usePadding={false}
                            />
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </React.Fragment>
                ))}
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            </div>

            <div className="hidden lg:block">
              <div>
                <div className="mt-2 flex justify-between items-baseline">
                  <div className=" text-lg flex items-center font-medium text-[var(--color-text)]">
                    <span className="relative flex mr-2 h-3 w-3">
                      {/* Outer fading ring */}
                      <span className="absolute inset-0 rounded-full bg-red-400 opacity-40 animate-ping" />

                      {/* Second ring */}
                      <span className="absolute inset-0 rounded-full bg-red-400 opacity-60 animate-ping [animation-delay:500ms]" />

                      {/* Center bullet */}
                      <span className="relative h-3 w-3 rounded-full bg-red-500" />
                    </span>
                    Today's top rankings
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected("Today")}
                    className="text-sm font-semibold text-[var(--color-primary)] transition-colors hover:text-[var(--color-primary-hover)] hover:underline"
                  >
                    See all
                  </button>
                </div>

                <div className="mt-2 grid gap-3">
                  {rightList.map((account, index) => (
                    <HorizontalCard
                      key={account.id ?? `${account.instagram_handle}-${index}`}
                      title={account.instagram_handle}
                      blueTick={account.blue_tick}
                      price={getPriceValue(account.amount)}
                      image={
                        account.image ||
                        account.instagram_handle?.slice(0, 2).toUpperCase() ||
                        "IG"
                      }
                      rank={index + 1}
                      compact={true}
                      className="!border-0 !bg-transparent !shadow-none"
                      tone={getCardTone(index, rightList.length || 5)}
                      onClaim={handleClaimRankClick}
                      onClick={() => handleAccountClick(account)}
                      showClaimBadge={false}
                      useBackground={false}
                      usePadding={false}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mx-auto grid w-full max-w-4xl grid-cols-1 gap-6 lg:grid-cols-[7fr_3fr]">
            <div>
              <div className="w-full flex flex-col items-center justify-center">
                {leftList.map((account, index) => (
                  <React.Fragment
                    key={account.id ?? `${account.instagram_handle}-${index}`}
                  >
                    <div
                      className={`${index >= 3 ? "mt-0" : "mt-4"} max-w-4xl w-full flex items-center`}
                    >
                      <HorizontalCard
                        title={account.instagram_handle}
                        blueTick={account.blue_tick}
                        subtitle={
                          account.category?.relation || "Instagram Account"
                        }
                        price={getPriceValue(account.amount)}
                        image={
                          account.image ||
                          account.instagram_handle?.slice(0, 2).toUpperCase() ||
                          "IG"
                        }
                        rank={getMainRank(index)}
                        tone={getCardTone(index, leftList.length || 5)}
                        className={
                          index >= 3
                            ? "border-b border-[var(--color-text-muted)]"
                            : ""
                        }
                        flat={index >= 3}
                        onClaim={handleClaimRankClick}
                        onClick={() => handleAccountClick(account)}
                      />
                    </div>
                    {(index + 1) % 10 === 0 ? (
                      <Divider
                        label={
                          <Badge variant="primary">
                            Top {getMainRank(index)}
                          </Badge>
                        }
                        className="my-6 w-full max-w-4xl"
                      />
                    ) : null}
                    {index === 9 && rightList.length > 0 ? (
                      <div className="my-4 w-full min-w-0 px-1 lg:hidden">
                        <div className="flex items-center justify-between gap-3 text-base font-medium text-[var(--color-text)]">
                          <div className="flex items-center">
                            <span className="relative mr-2 flex h-3 w-3">
                              <span className="absolute inset-0 animate-ping rounded-full bg-[var(--color-primary)] opacity-40" />
                              <span className="absolute inset-0 animate-ping rounded-full bg-[var(--color-primary)] opacity-60 [animation-delay:500ms]" />
                              <span className="relative h-3 w-3 rounded-full bg-[var(--color-primary)]" />
                            </span>
                            All-time top rankings
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelected("All-time")}
                            className="shrink-0 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] hover:underline"
                          >
                            See all
                          </button>
                        </div>
                        <div className="mt-2 grid gap-2">
                          {rightList.map((topAccount, topIndex) => (
                            <HorizontalCard
                              key={
                                topAccount.id ??
                                `${topAccount.instagram_handle}-${topIndex}`
                              }
                              title={topAccount.instagram_handle}
                              blueTick={topAccount.blue_tick}
                              price={getPriceValue(topAccount.amount)}
                              image={
                                topAccount.image ||
                                topAccount.instagram_handle
                                  ?.slice(0, 2)
                                  .toUpperCase() ||
                                "IG"
                              }
                              rank={topIndex + 1}
                              compact
                              className="!w-full !max-w-none !border-0 !bg-transparent !shadow-none"
                              tone={getCardTone(
                                topIndex,
                                rightList.length || 5,
                              )}
                              onClaim={handleClaimRankClick}
                              onClick={() => handleAccountClick(topAccount)}
                              showClaimBadge={false}
                              useBackground={false}
                              usePadding={false}
                            />
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </React.Fragment>
                ))}
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            </div>

            <div className="hidden lg:block">
              <div>
                <div className="mt-2 flex justify-between items-center">
                  <div className=" flex items-center text-lg font-medium text-[var(--color-text)]">
                    <Trophy size={16} className="inline-block mr-1" />
                    All-time top rankings
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected("All-time")}
                    className="text-sm font-semibold text-[var(--color-primary)] transition-colors hover:text-[var(--color-primary-hover)] hover:underline"
                  >
                    See all
                  </button>
                </div>

                <div className="mt-2 grid gap-3">
                  {rightList.map((account, index) => (
                    <HorizontalCard
                      key={account.id ?? `${account.instagram_handle}-${index}`}
                      title={account.instagram_handle}
                      blueTick={account.blue_tick}
                      price={getPriceValue(account.amount)}
                      image={
                        account.image ||
                        account.instagram_handle?.slice(0, 2).toUpperCase() ||
                        "IG"
                      }
                      rank={index + 1}
                      compact={true}
                      className="!border-0 !bg-transparent !shadow-none"
                      tone={getCardTone(index, rightList.length || 5)}
                      onClaim={handleClaimRankClick}
                      showClaimBadge={false}
                      useBackground={false}
                      usePadding={false}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <Modal
        open={Boolean(selectedAccount)}
        onClose={() => setSelectedAccount(null)}
        size="lg"
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSelectedAccount(null)}
              // leftIcon={<X size={16} />}
              className="rounded-full"
            >
              Close
            </Button>
            <a
              href={getInstagramProfileUrl(selectedAccount)}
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
        {selectedAccount ? (
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(135deg,rgba(42,157,143,0.14),rgba(255,255,255,0.8))] p-4">
              <div className="relative flex items-center gap-3">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border-4 border-white bg-[var(--ui-primary-soft)] shadow-md">
                  {selectedAccount.image ? (
                    <img
                      src={selectedAccount.image}
                      alt={`${selectedAccount.instagram_handle} profile`}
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
                      @{selectedAccount.instagram_handle}
                    </span>
                    {selectedAccount.blue_tick ? (
                      <BadgeCheck
                        size={20}
                        aria-label="Verified Instagram account"
                        className="shrink-0 text-white"
                        fill="#0ea5e9"
                      />
                    ) : null}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className="rounded-full bg-white/80 px-2.5 py-1 text-xs font-semibold text-[var(--ui-primary)]">
                      Rank #{visibleSundaris.indexOf(selectedAccount) + 1}
                    </span>
                    <span className="rounded-full bg-white/80 px-2.5 py-1 text-xs font-semibold text-[var(--ui-text)]">
                      {getPriceValue(selectedAccount.amount)} claim
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 rounded-xl bg-[var(--ui-background)] py-2.5 text-center">
              {[
                ["Followers", selectedAccount.followers],
                ["Following", selectedAccount.following],
                ["Posts", selectedAccount.posts],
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
                {selectedAccount.bio || "No bio available."}
              </p>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
};

export default Home;
