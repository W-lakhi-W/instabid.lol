import "./Rules.css";

const Rules = () => (
  <main className="rules-page px-4 pb-16 pt-10 sm:px-6">
    <article className="rules-content mx-auto w-full max-w-4xl">
      <header className="rules-header">
        <h1>Rules</h1>
        <p>
          Instabid is a public leaderboard. There are no ads, no API keys, and
          no revenue share. You pay to stand above everyone else. Rank is what
          you pay, nothing else.
        </p>
      </header>

      <section className="rules-section">
        <h2>The boards</h2>
        <p>
          One payment ranks you on every board that includes that spend. The
          boards just look at different windows of time.
        </p>
        <ul>
          <li>
            <strong>All-time</strong> is the main board. Rank is everything you
            have ever paid for that listing. It does not expire.
          </li>
          <li>
            <strong>Today</strong> is the current UTC calendar day, midnight to
            midnight. Rank is what you spent since midnight UTC. The board
            resets when the next day starts.
          </li>
          <li>
            <strong>Daily</strong> is every UTC calendar day, starting August
            21, 2026. The current day stays live until it closes; past days
            freeze as an archive. Rank is what you spent that day.
          </li>
        </ul>
      </section>

      <section className="rules-section">
        <h2>How ranking works</h2>
        <ul>
          <li>
            New listings are whole Indian Rupees, $10 minimum, $999,999 maximum,
            $1 at a time. Ranks already on the board keep their amount until
            they raise or get outranked.
          </li>
          <li>
            Taking #1 costs at least $5 more than the current #1. Paying less
            still puts you on the board at whatever rank that amount can take.
            Equal amounts stay in the order they were placed; the older listing
            keeps the higher rank.
          </li>
          <li>
            Taking today&apos;s #1 costs at least $5 more than the most anyone
            else spent since midnight UTC.
          </li>
          <li>
            Already on the list? Enter the same URL or @handle again and raise
            your rank. The new amount must be at least $1 above your current
            rank; checkout only charges the difference. Someone else cannot take
            your rank by paying that difference.
          </li>
        </ul>
      </section>

      <section className="rules-section">
        <h2>What you can list</h2>
        <ul>
          <li>An Instagram @handle.</li>
          <li>
            Chat and invite links are not allowed: Telegram, WhatsApp, Discord,
            Messenger, Signal, and similar. The board is for Instagram and
            profiles, not group chats.
          </li>
          <li>
            Sexual content is not allowed. If it is porn, NSFW, explicit profile
            image or an adult platform, it does not belong on the board.
          </li>
        </ul>
      </section>

      <section className="rules-section">
        <h2>After you pay</h2>
        <ul>
          <li>
            Your listing is public. Clicks go to the URL or profile you
            submitted, without query parameters.
          </li>
          <li>
            A completed payment is what claims the rank. Payments are not
            refundable.
          </li>
          <li>
            Paying means you agree to the service terms and privacy practices,
            including the requirement that listed projects show valid company
            details. The full documents are available in the footer.
          </li>
        </ul>
      </section>
    </article>
  </main>
);

export default Rules;
