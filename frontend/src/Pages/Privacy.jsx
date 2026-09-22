import "./Legal.css";

const Privacy = () => (
  <main className="legal-page px-4 pb-16 pt-10 sm:px-6">
    <article className="legal-content mx-auto w-full">
      <header className="legal-header">
        <h1>Privacy Policy</h1>
        <p>
          This policy describes the information instabid.lol uses to operate
          public rankings, process claims, and keep the service reliable.
        </p>
      </header>

      <section className="legal-section">
        <h2>Information we collect</h2>
        <ul>
          <li>
            Instagram handle and public profile information submitted for a
            claim.
          </li>
          <li>
            Claim amount, payment order details, and payment verification
            status.
          </li>
          <li>Optional payer information entered during checkout.</li>
          <li>
            Basic technical and activity information needed to operate the
            website.
          </li>
        </ul>
      </section>

      <section className="legal-section">
        <h2>How we use information</h2>
        <p>
          We use this information to verify profiles, create and display
          rankings, process payments, prevent abuse, answer support requests,
          and monitor the performance and security of the service.
        </p>
      </section>

      <section className="legal-section">
        <h2>Public information</h2>
        <p>
          A verified listing is public. The Instagram handle, profile image,
          public profile details, category, claim amount, and ranking date may
          appear on the website. Do not submit information that you do not want
          displayed publicly.
        </p>
      </section>

      <section className="legal-section">
        <h2>Payments and third parties</h2>
        <p>
          Payments are handled by our payment provider. We receive payment
          status and transaction identifiers needed to verify a claim, but your
          full payment credentials are handled by the provider under its own
          privacy policy.
        </p>
      </section>

      <section className="legal-section">
        <h2>Retention and your choices</h2>
        <p>
          We retain listing and payment records for operating the rankings,
          resolving disputes, and meeting legal or accounting obligations. You
          may contact the service owner to ask about correcting or removing
          information, subject to records we must retain and information that is
          already public through a verified listing.
        </p>
      </section>

      <section className="legal-section">
        <h2>Policy changes</h2>
        <p>
          We may update this policy as the service or legal requirements change.
          The current version is the version published on this page.
        </p>
      </section>
    </article>
  </main>
);

export default Privacy;
