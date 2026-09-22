import { useEffect, useState } from "react";
import { getSundaris } from "../services/api";
import { Link } from "react-router-dom";
import "./Footer.css";

const Footer = ({ activeUsers = 0, categories = [] }) => {
  const [listedAccounts, setListedAccounts] = useState("-");

  useEffect(() => {
    let active = true;

    getSundaris({ page: 1, period: "all-time", category: "All" })
      .then((accounts) => {
        if (!active) return;
        setListedAccounts(Number(accounts?.count || 0).toLocaleString("en-US"));
      })
      .catch((error) => console.error("Failed to load footer stats:", error));

    return () => {
      active = false;
    };
  }, []);

  return (
    <footer className="site-footer">
      <div className="site-footer-content">
        <p className="site-footer-intro">
          Some stats about this <span>simple side project</span> since launch
        </p>

        <div className="site-footer-stats">
          <div className="site-footer-stat site-footer-stat-live">
            <strong>
              <span className="footer-live-indicator" aria-hidden="true">
                <span className="footer-live-ring footer-live-ring-first" />
                <span className="footer-live-ring footer-live-ring-second" />
                <span className="footer-live-dot" />
              </span>
              {activeUsers.toLocaleString("en-US")}
            </strong>
            <span>active visitors</span>
          </div>
          <div className="site-footer-stat">
            <strong>{listedAccounts}</strong>
            <span>listed accounts</span>
          </div>
          <div className="site-footer-stat">
            <strong>
              {categories.length
                ? categories.length.toLocaleString("en-US")
                : "-"}
            </strong>
            <span>categories</span>
          </div>
        </div>

        <p className="site-footer-credit">
          Built for account discovery · Powered by live rankings
        </p>
        <nav className="site-footer-links" aria-label="Footer navigation">
          <Link to="/about">About</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/daily">Daily ranks</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/privacy">Privacy</Link>
        </nav>

        <Link className="site-footer-brand" to="/" aria-label="Go to home page">
          <span>A</span>
          <strong>instabid.lol</strong>
          <small>LIVE RANKINGS</small>
        </Link>
      </div>
    </footer>
  );
};

export default Footer;
