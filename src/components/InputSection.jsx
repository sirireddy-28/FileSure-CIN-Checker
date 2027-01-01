const PLACEHOLDER_TEXT = `Paste one CIN or LLPIN per line, for example:
L17110MH1973PLC019786
U72900TG2020PTC145448
AAA-1234
AAB-5678`;

// InputSection renders the frosted-glass checker panel inside #checker.
function InputSection({
  inputText,
  onInputChange,
  onCheck,
  onLoadSamples,
  onClear,
  lineCount,
  canClear,
  errorMessage,
}) {
  return (
    <section
      id="checker"
      className="section-block checker-section"
      aria-labelledby="checker-heading"
    >
      <div className="container">
        <div className="glass-card input-card">
          <div className="input-card-header">
            <div>
              <span className="section-kicker">Workspace</span>
              <h2 id="checker-heading" className="panel-title">
                Batch Identifier Checker
              </h2>
              <p className="panel-description">
                Paste multiple CIN or LLPIN numbers (one per line) to validate
                structure, detect duplicates, and decode every segment.
              </p>
            </div>

            <span className="entry-counter-pill" aria-live="polite">
              {lineCount} {lineCount === 1 ? 'entry' : 'entries'}
            </span>
          </div>

          <div className="field-header">
            <label htmlFor="identifier-input" className="field-label">
              Identification Numbers
              <span className="field-hint"> (one per line, case-insensitive)</span>
            </label>
          </div>

          <textarea
            id="identifier-input"
            className="number-textarea"
            value={inputText}
            onChange={(event) => onInputChange(event.target.value)}
            placeholder={PLACEHOLDER_TEXT}
            rows={8}
            spellCheck="false"
            autoCapitalize="characters"
          />

          {errorMessage && (
            <p className="inline-error" role="alert">
              {errorMessage}
            </p>
          )}

          <div className="button-row">
            <button
              type="button"
              className="btn btn-mint"
              onClick={onCheck}
            >
              Check Numbers
            </button>
            <button
              type="button"
              className="btn btn-glass"
              onClick={onLoadSamples}
            >
              Try Sample Numbers
            </button>
            <button
              type="button"
              className="btn btn-subtle"
              onClick={onClear}
              disabled={!canClear}
            >
              Clear
            </button>
          </div>

          <div className="privacy-note">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <span>
              <strong>Private local processing:</strong> Everything runs
              entirely inside your browser. No numbers are uploaded, logged, or
              sent to any server or API.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default InputSection;
