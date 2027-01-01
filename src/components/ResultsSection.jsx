import { useEffect, useMemo, useState } from 'react';
import { downloadResultsCsv } from '../utils/csvExport.js';

// Render results in chunks so very large inputs (thousands of lines) stay responsive.
const PAGE_SIZE = 50;
// Truncate display strings for extremely long single lines without mutating stored data.
const MAX_DISPLAY_LENGTH = 64;

function truncateDisplay(value) {
  const text = typeof value === 'string' ? value : '';
  if (text.length <= MAX_DISPLAY_LENGTH) {
    return text;
  }
  return `${text.slice(0, MAX_DISPLAY_LENGTH)}… (${text.length.toLocaleString()} chars)`;
}

function getArrayField(item, fieldName) {
  const value = item?.[fieldName];
  if (Array.isArray(value)) {
    return value;
  }

  // Surface a clear warning if stale HMR state or malformed data omits a required array,
  // instead of crashing the UI or silently swallowing a real validation bug.
  if (import.meta.env?.DEV) {
    console.warn(
      `ResultsSection received an item missing "${fieldName}" array (possibly stale hot-reload state).`,
      item
    );
  }
  return [];
}

function getFieldToneClass(text) {
  if (typeof text !== 'string') {
    return '';
  }
  if (text.startsWith('Invalid (')) {
    return 'field-invalid';
  }
  if (/unverified/i.test(text)) {
    return 'field-warning';
  }
  return '';
}

function ResultsSection({ results, summary, hasChecked }) {
  const [filter, setFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const safeResults = Array.isArray(results) ? results : [];
  const safeSummary = {
    total: summary?.total ?? safeResults.length,
    valid: summary?.valid ?? 0,
    warnings: summary?.warnings ?? 0,
    invalid: summary?.invalid ?? 0,
    duplicates: summary?.duplicates ?? 0,
  };

  // Reset filter and visible window whenever a fresh batch of results arrives.
  useEffect(() => {
    setFilter('all');
    setVisibleCount(PAGE_SIZE);
  }, [results]);

  const filteredResults = useMemo(() => {
    if (filter === 'valid') {
      return safeResults.filter((item) => item?.isValid);
    }
    if (filter === 'warnings') {
      return safeResults.filter(
        (item) => Array.isArray(item?.warnings) && item.warnings.length > 0
      );
    }
    if (filter === 'invalid') {
      return safeResults.filter((item) => !item?.isValid);
    }
    return safeResults;
  }, [safeResults, filter]);

  const visibleResults = filteredResults.slice(0, visibleCount);
  const remainingCount = filteredResults.length - visibleResults.length;

  function handleDownloadCsv() {
    downloadResultsCsv(safeResults);
  }

  return (
    <section className="section-block results-section" aria-labelledby="results-heading">
      <div className="container">
        <div className="glass-card results-card">
          <div className="results-header">
            <div>
              <span className="section-kicker">Output</span>
              <h2 id="results-heading" className="panel-title">
                Results
              </h2>
              <p className="results-subtitle">
                {hasChecked
                  ? `${safeSummary.total} ${
                      safeSummary.total === 1 ? 'entry' : 'entries'
                    } checked in input order`
                  : 'Validated CIN and LLPIN breakdowns will appear here'}
              </p>
            </div>

            {hasChecked && (
              <div className="results-header-actions">
                <span className="status-pill status-neutral">
                  Format check only
                </span>
                <button
                  type="button"
                  className="btn btn-glass btn-export"
                  onClick={handleDownloadCsv}
                  disabled={safeResults.length === 0}
                >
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
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  Download CSV
                </button>
              </div>
            )}
          </div>

          {!hasChecked ? (
            <div className="empty-state">
              <div className="empty-icon" aria-hidden="true">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                  <rect x="9" y="3" width="6" height="4" rx="1" />
                  <path d="M9 12h6" />
                  <path d="M9 16h4" />
                </svg>
              </div>
              <p className="empty-title">No numbers checked yet</p>
              <p className="empty-description">
                Paste your CIN or LLPIN numbers above or click{' '}
                <strong>Try Sample Numbers</strong>, then press{' '}
                <strong>Check Numbers</strong> to inspect results.
              </p>
            </div>
          ) : (
            <>
              <div className="notice-banner">
                <strong>Format validation only:</strong> A{' '}
                <strong>Valid Format</strong> result confirms structural rules
                only — it does <strong>not</strong> verify live Ministry of
                Corporate Affairs (MCA) records.
              </div>

              <div
                className="summary-grid"
                aria-label="Validation summary"
                aria-live="polite"
              >
                <div className="summary-tile">
                  <span className="summary-label">Total</span>
                  <span className="summary-value">{safeSummary.total}</span>
                </div>
                <div className="summary-tile summary-valid">
                  <span className="summary-label">Valid Format</span>
                  <span className="summary-value">{safeSummary.valid}</span>
                </div>
                <div className="summary-tile summary-invalid">
                  <span className="summary-label">Invalid Format</span>
                  <span className="summary-value">{safeSummary.invalid}</span>
                </div>
                <div className="summary-tile summary-warning">
                  <span className="summary-label">Warnings</span>
                  <span className="summary-value">{safeSummary.warnings}</span>
                </div>
                <div className="summary-tile">
                  <span className="summary-label">Duplicates</span>
                  <span className="summary-value">
                    {safeSummary.duplicates}
                  </span>
                </div>
              </div>

              <p className="summary-footnote">
                <strong>Note:</strong> Entries with warnings (unverified state
                codes or all-zero serials) are included in the{' '}
                <strong>Valid Format</strong> count because they satisfy the
                structural format rules.
              </p>

              <div className="csv-note">
                <strong>CSV export note:</strong> Exports include all{' '}
                {safeSummary.total}{' '}
                {safeSummary.total === 1 ? 'entry' : 'entries'} with spreadsheet
                formula-injection protection. Spreadsheet apps like Excel may
                still strip leading zeros (e.g., <code>019786</code>,{' '}
                <code>01631</code>) if opened directly — import via{' '}
                <em>Data &rarr; From Text/CSV</em> and set those columns to{' '}
                <strong>Text</strong> to preserve them.
              </div>

              <div className="filter-bar" role="group" aria-label="Filter results">
                {[
                  { id: 'all', label: `All (${safeSummary.total})` },
                  { id: 'valid', label: `Valid (${safeSummary.valid})` },
                  {
                    id: 'warnings',
                    label: `Warnings (${safeSummary.warnings})`,
                  },
                  { id: 'invalid', label: `Invalid (${safeSummary.invalid})` },
                ].map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`filter-btn ${filter === option.id ? 'active' : ''}`}
                    onClick={() => {
                      setFilter(option.id);
                      setVisibleCount(PAGE_SIZE);
                    }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {visibleResults.length === 0 ? (
                <div className="empty-state compact-empty">
                  <p className="empty-title">No matching entries</p>
                  <p className="empty-description">
                    There are no {filter} entries in this batch.
                  </p>
                </div>
              ) : (
                <ul className="results-list">
                  {visibleResults.map((item, idx) => {
                    const errors = getArrayField(item, 'errors');
                    const warnings = getArrayField(item, 'warnings');
                    const hasWarnings = warnings.length > 0;
                    const displayValue =
                      typeof item?.normalized === 'string'
                        ? item.normalized
                        : '';
                    const statusClass = !item?.isValid
                      ? 'is-invalid'
                      : hasWarnings
                        ? 'is-warning'
                        : 'is-valid';
                    const badgeClass = !item?.isValid
                      ? 'badge-invalid'
                      : hasWarnings
                        ? 'badge-warning'
                        : 'badge-valid';
                    const badgeLabel = !item?.isValid
                      ? 'Invalid Format'
                      : hasWarnings
                        ? 'Valid · Warning'
                        : 'Valid Format';

                    return (
                      <li
                        key={item?.lineNumber ?? idx}
                        className={`result-card ${statusClass}`}
                      >
                        <div className="result-top">
                          <div className="result-main">
                            <span className="result-line-tag">
                              Line {item?.lineNumber ?? idx + 1}
                            </span>
                            <code
                              className="result-value"
                              title={
                                displayValue.length > MAX_DISPLAY_LENGTH
                                  ? `Full length: ${displayValue.length.toLocaleString()} characters`
                                  : undefined
                              }
                            >
                              {truncateDisplay(displayValue)}
                            </code>
                          </div>

                          <div className="result-badges">
                            <span className="meta-badge">
                              {item?.idType ?? 'Unknown'}
                            </span>
                            {item?.isDuplicate && (
                              <span className="meta-badge duplicate-badge">
                                Duplicate of line {item.duplicateOfLine}
                              </span>
                            )}
                            {item?.wasNormalized && (
                              <span className="meta-badge">Uppercased</span>
                            )}
                            <span className={`status-badge ${badgeClass}`}>
                              {badgeLabel}
                            </span>
                          </div>
                        </div>

                        {/* Show errors BEFORE partially decoded segments so problems stand out first. */}
                        {errors.length > 0 && (
                          <div className="error-box" role="alert">
                            <p className="error-box-title">
                              {errors.length === 1
                                ? '1 validation issue detected:'
                                : `${errors.length} validation issues detected:`}
                            </p>
                            <ul className="error-list">
                              {errors.map((err, errIdx) => (
                                <li key={errIdx}>{err}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {hasWarnings && (
                          <div className="warning-box" role="status">
                            <p className="warning-box-title">
                              {warnings.length === 1
                                ? '1 verification warning:'
                                : `${warnings.length} verification warnings:`}
                            </p>
                            <ul className="warning-list">
                              {warnings.map((warn, warnIdx) => (
                                <li key={warnIdx}>{warn}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {item?.decoded && (
                          <>
                            {!item.isValid && (
                              <p className="partial-label">
                                Segment breakdown (invalid segments are marked):
                              </p>
                            )}
                            <dl className="decoded-grid">
                              <div className="decoded-item">
                                <dt>Entity Type</dt>
                                <dd>{item.decoded.entityType}</dd>
                              </div>
                              <div className="decoded-item">
                                <dt>Listing Status</dt>
                                <dd
                                  className={getFieldToneClass(
                                    item.decoded.listingStatus
                                  )}
                                >
                                  {item.decoded.listingStatus}
                                </dd>
                              </div>
                              <div className="decoded-item">
                                <dt>State / UT / RoC</dt>
                                <dd
                                  className={getFieldToneClass(
                                    item.decoded.state
                                  )}
                                >
                                  {item.decoded.state}
                                </dd>
                              </div>
                              <div className="decoded-item">
                                <dt>Incorporation Year</dt>
                                <dd
                                  className={getFieldToneClass(
                                    item.decoded.incorporationYear
                                  )}
                                >
                                  {item.decoded.incorporationYear}
                                </dd>
                              </div>
                              <div className="decoded-item">
                                <dt>Company Type</dt>
                                <dd
                                  className={getFieldToneClass(
                                    item.decoded.companyType
                                  )}
                                >
                                  {item.decoded.companyType}
                                </dd>
                              </div>
                              <div className="decoded-item">
                                <dt>Industry Code</dt>
                                <dd
                                  className={getFieldToneClass(
                                    item.decoded.industryCode
                                  )}
                                >
                                  {item.decoded.industryCode}
                                </dd>
                              </div>
                              <div className="decoded-item">
                                <dt>Registration Number</dt>
                                <dd
                                  className={getFieldToneClass(
                                    item.decoded.registrationNumber
                                  )}
                                >
                                  {item.decoded.registrationNumber}
                                </dd>
                              </div>
                            </dl>

                            {item.decoded.stateNote && !hasWarnings && (
                              <p className="state-note">
                                {item.decoded.stateNote}
                              </p>
                            )}
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}

              {remainingCount > 0 && (
                <div className="load-more-row">
                  <p className="load-more-info">
                    Showing {visibleResults.length} of {filteredResults.length}{' '}
                    entries
                  </p>
                  <button
                    type="button"
                    className="btn btn-glass"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  >
                    Show next {Math.min(PAGE_SIZE, remainingCount)} entries
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default ResultsSection;
