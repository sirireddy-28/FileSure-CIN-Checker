const STEPS = [
  {
    number: '01',
    title: 'Paste Multiple Entries',
    description:
      'Enter one CIN or LLPIN per line. Lowercase letters, extra spaces, blank lines, and common hidden PDF characters are handled cleanly.',
  },
  {
    number: '02',
    title: 'Validate & Decode Locally',
    description:
      'Every segment is checked inside your browser with clear errors for invalid positions and warnings for unverified state codes or all-zero serials.',
  },
  {
    number: '03',
    title: 'Filter & Export Safely',
    description:
      'Review summary metrics, isolate valid, warning, or invalid records, and export all results as a formula-safe CSV for working papers.',
  },
];

function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="section-block"
      aria-labelledby="how-heading"
    >
      <div className="container">
        <div className="section-heading">
          <span className="section-kicker">Workflow</span>
          <h2 id="how-heading" className="section-title">
            How It Works
          </h2>
          <p className="section-description">
            Built for quick structural checks by chartered accountants, company
            secretaries, lawyers, and business owners.
          </p>
        </div>

        <div className="steps-grid">
          {STEPS.map((step) => (
            <article key={step.number} className="glass-card step-card">
              <span className="step-number">{step.number}</span>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-description">{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowItWorksSection;
