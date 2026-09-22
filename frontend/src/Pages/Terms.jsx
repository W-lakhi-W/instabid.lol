import "./Legal.css";

const Terms = () => (
  <main className="legal-page px-4 pb-16 pt-10 sm:px-6">
    <article className="legal-content mx-auto w-full">
      <header className="legal-header">
        <h1>Terms of Service</h1>
        <p>
          These terms explain how instabid.lol works when you browse the
          rankings, submit an Instagram account, or make a payment.
        </p>
      </header>

      <section className="legal-section">
        <h2>Using the service</h2>
        <p>
          You may use instabid.lol to discover public rankings and submit an
          eligible Instagram profile. You must provide information that is
          accurate, current, and authorized for you to submit.
        </p>
        <p>
          You are responsible for your account submission and for complying with
          Instagram&apos;s terms and all applicable laws.
        </p>
      </section>

      <section className="legal-section">
        <h2>Rankings and payments</h2>
        <ul>
          <li>
            Rankings are determined by verified payment amounts and timing.
          </li>
          <li>
            Prices and rank availability can change as other users submit
            claims.
          </li>
          <li>
            A payment is complete only after it is verified by our payment
            provider.
          </li>
          <li>
            Payments are generally non-refundable once a claim has been
            verified.
          </li>
        </ul>
      </section>

      <section className="legal-section">
        <h2>Prohibited submissions</h2>
        <p>
          Do not submit profiles that are unlawful, misleading, abusive,
          impersonating another person, or primarily sexual or explicit. We may
          remove a listing, reject a claim, or restrict access when content
          violates these terms or creates a risk for the service.
        </p>
      </section>

      <section className="legal-section">
        <h2>Availability and changes</h2>
        <p>
          We may update, suspend, or discontinue parts of the service, including
          rankings and profile data, without guaranteeing uninterrupted
          availability. We may update these terms when the service changes. The
          current version is the version published on this page.
        </p>
      </section>

      <section className="legal-section">
        <h2>Contact</h2>
        <p>
          For questions about these terms or a listing, contact the service
          owner through the contact method provided on the website.
        </p>
      </section>
    </article>
  </main>
);

export default Terms;
