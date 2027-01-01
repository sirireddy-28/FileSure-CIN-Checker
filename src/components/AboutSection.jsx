import { useState } from 'react';

const CIN_SEGMENTS = [
  {
    id: 'listing',
    positions: 'Char 1',
    sample: 'L',
    label: 'Listing Status',
    summary: 'Indicates whether the company is listed on a stock exchange.',
    rule: 'Must be "L" (Listed) or "U" (Unlisted).',
    exampleNote:
      'In this example, "L" indicates a listed company. Private companies typically carry "U".',
  },
  {
    id: 'industry',
    positions: 'Chars 2–6',
    sample: '17110',
    label: 'Industry / NIC Code',
    summary: 'Represents the primary economic activity classification.',
    rule: 'Exactly 5 ASCII digits (00000–99999) based on the NIC system.',
    exampleNote:
      'Format-only checks confirm 5 digits without bundling full NIC-2004/2008 industry name tables.',
  },
  {
    id: 'state',
    positions: 'Chars 7–8',
    sample: 'MH',
    label: 'State / UT / RoC Code',
    summary: 'Identifies the Registrar of Companies (RoC) jurisdiction.',
    rule: '2-letter MCA CIN code (e.g., MH, DL, KA, TG, UR, CT, LH, OD, OR, PN, TZ).',
    exampleNote:
      'Vehicle or tax codes (such as TS, CG, or LA) are not treated as confirmed MCA CIN codes and trigger a warning.',
  },
  {
    id: 'year',
    positions: 'Chars 9–12',
    sample: '1973',
    label: 'Incorporation Year',
    summary: 'The 4-digit calendar year the company was incorporated.',
    rule: '4 ASCII digits from 1850 (documented assumption) through the current year.',
    exampleNote:
      'Future years and impossible years (such as 0000) are rejected. Digitized MCA records commonly start around 1857.',
  },
  {
    id: 'type',
    positions: 'Chars 13–15',
    sample: 'PLC',
    label: 'Company Type',
    summary: 'Classifies ownership structure and liability category.',
    rule: 'Recognized 3-letter code: PLC, PTC, OPC, GOI, SGC, NPL, FLC, FTC, ULL, ULT, GAP, or GAT.',
    exampleNote:
      '"PLC" denotes a Public Limited Company; "PTC" denotes a Private Limited Company.',
  },
  {
    id: 'reg',
    positions: 'Chars 16–21',
    sample: '019786',
    label: 'Registration Number',
    summary: 'The sequential 6-digit serial allotted by the RoC.',
    rule: 'Exactly 6 ASCII digits (leading zeros are significant).',
    exampleNote:
      'An all-zero serial (000000) passes format checks with a warning for manual MCA review.',
  },
];

function AboutSection() {
  const [activeId, setActiveId] = useState(CIN_SEGMENTS[0].id);
  const activeSegment =
    CIN_SEGMENTS.find((seg) => seg.id === activeId) ?? CIN_SEGMENTS[0];

  return (
    <section
      id="about"
      className="section-block"
      aria-labelledby="about-heading"
    >
      <div className="container">
        <div className="section-heading">
          <span className="section-kicker">Reference Guide</span>
          <h2 id="about-heading" className="section-title">
            About CIN &amp; LLPIN
          </h2>
          <p className="section-description">
            Select any segment of the 21-character example CIN below to inspect
            its position, format rule, and meaning.
          </p>
        </div>

        {/* Interactive 6-segment CIN visualizer */}
        <div className="glass-card visualizer-card">
          <div className="visualizer-header">
            <span className="visualizer-label">Interactive 21-Character CIN</span>
            <span className="visualizer-hint">
              Click or focus a segment to inspect
            </span>
          </div>

          <div
            className="cin-segments-row"
            role="tablist"
            aria-label="CIN segments"
          >
            {CIN_SEGMENTS.map((seg) => {
              const isSelected = seg.id === activeId;
              return (
                <button
                  key={seg.id}
                  type="button"
                  role="tab"
                  tabIndex={isSelected ? 0 : -1}
                  aria-selected={isSelected}
                  aria-controls={`panel-${seg.id}`}
                  id={`tab-${seg.id}`}
                  className={`cin-seg-btn ${isSelected ? 'is-active' : ''}`}
                  onClick={() => setActiveId(seg.id)}
                  onKeyDown={(event) => {
                    const currentIndex = CIN_SEGMENTS.findIndex(
                      (item) => item.id === seg.id
                    );
                    let nextIndex = currentIndex;

                    if (event.key === 'ArrowRight') {
                      nextIndex = (currentIndex + 1) % CIN_SEGMENTS.length;
                    } else if (event.key === 'ArrowLeft') {
                      nextIndex =
                        (currentIndex - 1 + CIN_SEGMENTS.length) %
                        CIN_SEGMENTS.length;
                    } else if (event.key === 'Home') {
                      nextIndex = 0;
                    } else if (event.key === 'End') {
                      nextIndex = CIN_SEGMENTS.length - 1;
                    } else {
                      return;
                    }

                    event.preventDefault();
                    const nextSegment = CIN_SEGMENTS[nextIndex];
                    setActiveId(nextSegment.id);
                    document.getElementById(`tab-${nextSegment.id}`)?.focus();
                  }}
                >
                  <span className="cin-seg-pos">{seg.positions}</span>
                  <span className="cin-seg-code">{seg.sample}</span>
                  <span className="cin-seg-name">{seg.label}</span>
                </button>
              );
            })}
          </div>

          <div
            id={`panel-${activeSegment.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeSegment.id}`}
            className="segment-detail-panel"
          >
            <div className="segment-detail-top">
              <div>
                <span className="segment-detail-pos">
                  {activeSegment.positions} · Example:{' '}
                  <code>{activeSegment.sample}</code>
                </span>
                <h3 className="segment-detail-title">{activeSegment.label}</h3>
              </div>
            </div>
            <p className="segment-detail-summary">{activeSegment.summary}</p>
            <div className="segment-detail-meta">
              <div className="detail-meta-item">
                <span className="detail-meta-label">Validation Rule</span>
                <span className="detail-meta-text">{activeSegment.rule}</span>
              </div>
              <div className="detail-meta-item">
                <span className="detail-meta-label">Practical Note</span>
                <span className="detail-meta-text">
                  {activeSegment.exampleNote}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Side-by-side comparison explaining why LLPIN differs from CIN */}
        <div className="comparison-grid">
          <article className="glass-card comparison-card">
            <div className="comparison-badge badge-cin">CIN · 21 Characters</div>
            <code className="comparison-example">L17110MH1973PLC019786</code>
            <p className="comparison-text">
              Companies registered under the Companies Act receive a structured
              21-character identifier encoding listing status, 5-digit industry
              code, RoC state code, incorporation year, company classification,
              and 6-digit serial number.
            </p>
          </article>

          <article className="glass-card comparison-card">
            <div className="comparison-badge badge-llpin">
              LLPIN · 8 Characters
            </div>
            <code className="comparison-example">AAA-1234</code>
            <p className="comparison-text">
              Under the <strong>Limited Liability Partnership Act, 2008</strong>,
              an LLPIN is strictly a sequential ID (three English letters, a
              hyphen, and four digits). It does <strong>not</strong> encode
              state, incorporation year, listing status, or industry code — so
              this tool explicitly displays{' '}
              <em>&ldquo;Not encoded in LLPIN&rdquo;</em> and{' '}
              <em>&ldquo;Not applicable&rdquo;</em> instead of inventing values.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

export default AboutSection;
